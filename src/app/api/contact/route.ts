import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, subject, message, honeypot } = await req.json();

    // Honeypot spam protection
    if (honeypot) {
      // Quietly return success to bots without processing
      return NextResponse.json({ success: true });
    }

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Please provide name, email, and message.' },
        { status: 400 }
      );
    }

    console.log(
      `[CONTACT FORM] Received inquiry from ${name} (${email}, ${phone || 'No phone'}): [${subject || 'General'}] ${message}`
    );

    return NextResponse.json({
      success: true,
      message: 'Thank you for reaching out! Our team will get back to you within 24 hours.',
    });
  } catch {
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
