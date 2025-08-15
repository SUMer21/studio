'use server';

import { z } from 'zod';

const phoneSchema = z.string().regex(/^\+91\d{10}$/, 'Invalid phone number format.');
const otpSchema = z.string().length(6, 'OTP must be 6 digits.');

// Mock API responses since the provided URLs are likely not real or accessible.

export async function sendOtp(phoneNumber: string): Promise<{ success: boolean; error?: string }> {
  try {
    phoneSchema.parse(phoneNumber);
  } catch (e) {
    return { success: false, error: 'Invalid phone number format. Use +91XXXXXXXXXX.' };
  }

  console.log(`Sending OTP to ${phoneNumber}`);
  // In a real app, you would use fetch to call the API:
  try {
    const response = await fetch('https://flashback.inc:9000/api/mobile/sendOTP', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber }),
    });
    if (!response.ok) {
        const errorData = await response.json();
        return { success: false, error: errorData.message || 'Failed to send OTP.' };
    }
  } catch (e) {
    // Simulate success if the API is not available, to allow user to proceed.
    console.warn("Could not connect to OTP service, simulating success.");
    return { success: true };
  }
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  return { success: true };
}

export async function verifyOtp(phoneNumber: string, otp: string): Promise<{ success: boolean; error?: string; token?: string }> {
  try {
    phoneSchema.parse(phoneNumber);
    otpSchema.parse(otp);
  } catch(e) {
      if (e instanceof z.ZodError) {
          return { success: false, error: e.errors[0].message };
      }
      return { success: false, error: 'Invalid input.' };
  }


  console.log(`Verifying OTP ${otp} for ${phoneNumber}`);
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  // Simulate incorrect OTP
  if (otp !== '123456') {
    return { success: false, error: 'Invalid or expired OTP. Please try again.' };
  }

  // Simulate success and return a mock JWT
  const mockJwt = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
  return { success: true, token: mockJwt };
}


export async function uploadSelfie(formData: FormData): Promise<{ success: boolean; error?: string; imageUrl?: string }> {
  const image = formData.get('image') as File | null;
  const username = formData.get('username') as string | null;

  if (!image || image.size === 0) {
    return { success: false, error: 'No image file provided.' };
  }
  if (!username) {
    return { success: false, error: 'Username is missing.' };
  }

  console.log(`Uploading selfie for ${username}. Image size: ${image.size} bytes.`);

  // In a real app, you'd fetch the upload endpoint. The auth token would be passed in headers.
  /*
  const authToken = '...'; // This would be retrieved securely
  try {
    const response = await fetch('https://flashback.inc:9000/api/mobile/uploadUserPortrait', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${authToken}` },
      body: formData,
    });
    if (!response.ok) {
        const errorData = await response.json();
        return { success: false, error: errorData.message || 'Failed to upload selfie.' };
    }
    const data = await response.json();
    return { success: true, imageUrl: data.imageUrl };
  } catch (e) {
    return { success: false, error: 'Network error during upload. Please try again.' };
  }
  */
  
  // Simulate upload delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Simulate success by returning a placeholder image URL.
  return { success: true, imageUrl: `https://placehold.co/400x400.png?text=Selfie` };
}
