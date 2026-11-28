import { z } from 'zod';

const name = z.string().trim().min(2, 'Enter your first and last name');
const email = z.string().trim().min(1, 'Enter your email').email('Enter an email like name@example.com');
const phone = z.string().trim().refine((v) => v.replace(/\D/g, '').length >= 10, 'Enter a 10-digit phone number');
const yesNo = z.enum(['Yes', 'No'], { errorMap: () => ({ message: 'Tell us if you are a paid member' }) });
const pref = z.enum(['Phone', 'Email'], { errorMap: () => ({ message: 'Choose how we should contact you' }) });
const honeypot = z.string().optional();

export const INQUIRY_TYPES = ['Event Information', 'Membership', 'Matrimonial', 'Sponsorship', 'Other'] as const;
export const VOLUNTEER_EVENTS = ['Summer Picnic', 'Balev Picnic', 'Navratri Garba', 'Havan', 'Diwali Dinner', 'AGM', 'Other'] as const;

export const contactSchema = z.object({
  name, email, phone, pref, member: yesNo,
  topic: z.enum(INQUIRY_TYPES, { errorMap: () => ({ message: 'Choose what your message is about' }) }),
  message: z.string().trim().min(10, 'Write a short message, at least a sentence'),
  consent: z.literal(true, { errorMap: () => ({ message: 'Please agree so we can reply to you' }) }),
  website: honeypot,
});

export const volunteerSchema = z.object({
  name, email, phone, pref, member: yesNo,
  address: z.string().trim().min(3, 'Enter your street and city'),
  interests: z.array(z.enum(VOLUNTEER_EVENTS)).min(1, 'Choose at least one event'),
  about: z.string().trim().min(10, 'Tell us a little about yourself'),
  why: z.string().trim().min(10, 'Tell us why you would like to volunteer'),
  consent: z.literal(true, { errorMap: () => ({ message: 'Please agree to the volunteer terms to send' }) }),
  website: honeypot,
});

const count = (msg: string) => z.coerce.number({ invalid_type_error: msg }).int(msg).min(0, msg).max(30, 'For groups over 30, please contact us');

export const registrationSchema = z.object({
  event: z.string().min(1, 'Choose the event you are registering for'),
  name, email, phone, member: yesNo,
  adults: count('Enter the number of adults').refine((n) => n >= 1, 'At least one adult must attend'),
  children: count('Enter the number of children'),
  photo: z.literal(true, { errorMap: () => ({ message: 'Please confirm you have read the photo consent' }) }),
  website: honeypot,
});

export type ContactForm = z.infer<typeof contactSchema>;
export type VolunteerForm = z.infer<typeof volunteerSchema>;
export type RegistrationForm = z.infer<typeof registrationSchema>;
