'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Bulk Order Inquiry');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState(''); // spam trap
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setErrorMessage(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMessage('Please fill in your name, email, and message.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message, honeypot }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Failed to submit form');
      } else {
        setStatusMessage(data.message || 'Message received! We will respond within 24 hours.');
        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
      }
    } catch {
      setErrorMessage('Network error submitting contact request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12 overflow-hidden">
      <motion.div 
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-2xl mx-auto space-y-3"
      >
        <span className="text-xs font-bold uppercase tracking-widest text-[#F65743]">
          Customer Support
        </span>
        <h1 className="text-4xl font-serif font-bold text-[#111111]">Get in Touch with INKTHREAD</h1>
        <p className="text-sm text-neutral-500">
          Have a question about custom t-shirt printing, bulk college merch, or order tracking? Our team is here to assist.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Contact Info (5 Cols) */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-5 bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-8 shadow-xs space-y-6"
        >
          <h2 className="font-serif font-bold text-xl text-[#111111]">Contact Information</h2>

          <div className="space-y-4 text-xs text-neutral-700">
            <motion.div whileHover={{ x: 3 }} className="flex items-start gap-3 p-2 rounded-xl transition-colors">
              <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#E8E2D5] text-[#F65743]">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-neutral-900 block mb-0.5">Printing Studio & Warehouse</span>
                <p className="text-neutral-500 leading-relaxed">
                  Sector 18, Udyog Vihar, Gurugram, Haryana 122015, India
                </p>
              </div>
            </motion.div>

            <motion.div whileHover={{ x: 3 }} className="flex items-start gap-3 p-2 rounded-xl transition-colors">
              <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#E8E2D5] text-[#F65743]">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-neutral-900 block mb-0.5">Helpline & WhatsApp</span>
                <p className="text-neutral-500">+91 98765 43210 (Mon–Sat, 10 AM – 7 PM IST)</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ x: 3 }} className="flex items-start gap-3 p-2 rounded-xl transition-colors">
              <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#E8E2D5] text-[#F65743]">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-neutral-900 block mb-0.5">Email Support</span>
                <p className="text-neutral-500">care@inkthread.in / bulk@inkthread.in</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ x: 3 }} className="flex items-start gap-3 p-2 rounded-xl transition-colors">
              <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#E8E2D5] text-[#F65743]">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-neutral-900 block mb-0.5">GST Registration</span>
                <p className="font-mono text-neutral-500">07AAAAA0000A1Z5</p>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Form (7 Cols) */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="lg:col-span-7 bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-10 shadow-xs space-y-6"
        >
          <h2 className="font-serif font-bold text-xl text-[#111111]">Send Us a Message</h2>

          <AnimatePresence>
            {statusMessage && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl flex items-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{statusMessage}</span>
              </motion.div>
            )}

            {errorMessage && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs font-bold rounded-2xl flex items-center gap-2"
              >
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                <span>{errorMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Anti-spam honeypot */}
            <input
              type="text"
              name="website"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Joydip Sarkar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#F65743] focus:outline-none bg-white cursor-pointer"
                >
                  <option value="Bulk Order Inquiry">Bulk / Corporate Order Inquiry</option>
                  <option value="Existing Order Tracking">Existing Order Status</option>
                  <option value="Custom Design Assistance">Custom Design Studio Help</option>
                  <option value="Partnership">Brand Collaboration / Creator Program</option>
                  <option value="General Question">General Question</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">Your Message *</label>
              <textarea
                required
                rows={4}
                placeholder="Describe your question, custom printing requirements, quantity, or query..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs focus:ring-2 focus:ring-[#F65743] focus:outline-none"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl bg-[#111111] hover:bg-black text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
            >
              <Send className="w-4 h-4 text-[#F65743]" />
              <span>{isSubmitting ? 'Sending Message...' : 'Send Message'}</span>
            </motion.button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
