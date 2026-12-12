export type FormErrors = Partial<Record<
  'fullName' | 'mobile' | 'email' | 'hostName' | 'purpose' | 'photo', string>>;

export function validateVisitor(f: {
  fullName: string; mobile: string; email: string;
  hostName: string; purpose: string; hasPhoto: boolean;
}): FormErrors {
  const e: FormErrors = {};
  if (f.fullName.trim().length < 2) e.fullName = 'Full name is required';
  if (!/^\d{10,15}$/.test(f.mobile.trim())) e.mobile = 'Enter 10-15 digits, numbers only';
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim()))
    e.email = 'Enter a valid email address';
  if (!f.hostName.trim()) e.hostName = 'Person to visit is required';
  if (!f.purpose.trim()) e.purpose = 'Purpose of visit is required';
  if (!f.hasPhoto) e.photo = 'Please capture a visitor photo';
  return e;
}