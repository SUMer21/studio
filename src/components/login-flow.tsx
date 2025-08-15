'use client';
import { useState } from 'react';
import PhoneNumberForm from './phone-number-form';
import OtpForm from './otp-form';
import LivenessCheck from './liveness-check';
import HomePage from './home-page';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot } from 'lucide-react';

type Step = 'PHONE_INPUT' | 'OTP_INPUT' | 'LIVENESS_CHECK' | 'HOME';

export default function LoginFlow() {
  const [step, setStep] = useState<Step>('PHONE_INPUT');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [authToken, setAuthToken] = useState<string>('');
  const [selfieUrl, setSelfieUrl] = useState<string>('');
  
  const headerDetails = {
    PHONE_INPUT: {
      title: 'Welcome!',
      description: 'Enter your mobile number to begin.',
    },
    OTP_INPUT: {
      title: 'Verify OTP',
      description: `We've sent a 6-digit code to ${phoneNumber}.`,
    },
    LIVENESS_CHECK: {
      title: 'Liveness Check',
      description: 'Please complete a quick check to verify your identity.',
    },
    HOME: {
      title: 'Welcome Back!',
      description: 'You have successfully logged in.',
    },
  };

  const handlePhoneSubmit = (phone: string) => {
    setPhoneNumber(phone);
    setStep('OTP_INPUT');
  };

  const handleOtpSubmit = (token: string) => {
    setAuthToken(token);
    setStep('LIVENESS_CHECK');
  };

  const handleSelfieUpload = (url: string) => {
    setSelfieUrl(url);
    setStep('HOME');
  };

  const handleBack = () => {
    if (step === 'OTP_INPUT') setStep('PHONE_INPUT');
    if (step === 'LIVENESS_CHECK') setStep('OTP_INPUT');
  };
  
  const handleRestart = () => {
    setStep('PHONE_INPUT');
    setPhoneNumber('');
    setAuthToken('');
    setSelfieUrl('');
  }

  const renderStep = () => {
    switch (step) {
      case 'PHONE_INPUT':
        return <PhoneNumberForm onSubmitSuccess={handlePhoneSubmit} />;
      case 'OTP_INPUT':
        return <OtpForm phoneNumber={phoneNumber} onSubmitSuccess={handleOtpSubmit} onBack={handleBack} />;
      case 'LIVENESS_CHECK':
        return <LivenessCheck phoneNumber={phoneNumber} authToken={authToken} onUploadSuccess={handleSelfieUpload} onBack={handleBack} />;
      case 'HOME':
        return <HomePage phoneNumber={phoneNumber} selfieUrl={selfieUrl} onRestart={handleRestart} />;
      default:
        return <PhoneNumberForm onSubmitSuccess={handlePhoneSubmit} />;
    }
  };

  return (
    <main className="flex min-h-full w-full items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md overflow-hidden border-2 shadow-2xl">
        <CardHeader className="text-center bg-secondary/50 p-6">
          <div className="flex justify-center items-center mb-4">
              <div className="bg-primary p-3 rounded-full">
                  <Bot className="h-8 w-8 text-primary-foreground" />
              </div>
          </div>
          <CardTitle className="font-headline text-2xl font-bold">{headerDetails[step].title}</CardTitle>
          <CardDescription>{headerDetails[step].description}</CardDescription>
        </CardHeader>
        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>
      </Card>
    </main>
  );
}
