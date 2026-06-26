import { dbConnect } from '@/lib/db';
import Donation from '@/models/Donation';
import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export async function POST(req) {
  await dbConnect();

  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.user.role !== 'donor') {
      return NextResponse.json({ error: 'Forbidden. Only donors can create donations.' }, { status: 403 });
    }

    const body = await req.json();
    const { foodDetails, quantity, pickupAddress, pickupTime } = body;

    if (!foodDetails || !quantity || !pickupAddress || !pickupTime) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    const newDonation = await Donation.create({
      donor: session.user.id,
      foodDetails,
      quantity,
      pickupAddress,
      pickupTime,
    });

    return NextResponse.json({ success: true, data: newDonation }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Server Error' }, { status: 500 });
  }
}

export async function GET(req) {
  await dbConnect();

  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const filter = searchParams.get('filter');

    let query = {};

    // If filter is 'my-donations', return only the logged-in donor's donations
    if (filter === 'my-donations') {
      if (session.user.role !== 'donor') {
        return NextResponse.json({ error: 'Only donors can view their donations.' }, { status: 403 });
      }
      query.donor = session.user.id;
    }

    // If filter is 'available', return all available donations for NGOs
    if (filter === 'available') {
      if (session.user.role !== 'ngo') {
        return NextResponse.json({ error: 'Only NGOs can view available donations.' }, { status: 403 });
      }
      query.status = 'available';
      query.ngo = null;
    }

    const donations = await Donation.find(query)
      .populate('donor', 'name email')
      .populate('ngo', 'name email')
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: donations }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Server Error' }, { status: 500 });
  }
}

export async function PATCH(req) {
  await dbConnect();

  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.user.role !== 'ngo') {
      return NextResponse.json({ error: 'Forbidden. Only NGOs can accept donations.' }, { status: 403 });
    }

    const body = await req.json();
    const { donationId } = body;

    if (!donationId) {
      return NextResponse.json({ error: 'Donation ID is required.' }, { status: 400 });
    }

    const donation = await Donation.findById(donationId);
    if (!donation) {
      return NextResponse.json({ error: 'Donation not found.' }, { status: 404 });
    }

    if (donation.status !== 'available') {
      return NextResponse.json({ error: 'This donation is no longer available.' }, { status: 400 });
    }

    if (donation.ngo !== null) {
      return NextResponse.json({ error: 'This donation has already been accepted.' }, { status: 400 });
    }

    // Update the donation with the NGO's ID and change status to 'accepted'
    donation.ngo = session.user.id;
    donation.status = 'accepted';
    await donation.save();

    return NextResponse.json({ success: true, data: donation }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Server Error' }, { status: 500 });
  }
}