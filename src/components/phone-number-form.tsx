'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { sendOtp } from '@/app/actions';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';

const FormSchema = z.object({
  phone: z.string().regex(/^\+91\d{10}$/, {
    message: 'Phone number must be in E.164 format (e.g., +919876543210).',
  }),
});

interface PhoneNumberFormProps {
  onSubmitSuccess: (phone: string) => void;
}

export default function PhoneNumberForm({ onSubmitSuccess }: PhoneNumberFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      phone: '+91',
    },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setIsLoading(true);
    const result = await sendOtp(data.phone);
    setIsLoading(false);

    if (result.success) {
      toast({
        title: 'Success',
        description: 'OTP has been sent to your mobile number via WhatsApp.',
      });
      onSubmitSuccess(data.phone);
    } else {
      form.setError('phone', { type: 'manual', message: result.error });
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error,
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number</FormLabel>
              <FormControl>
                <Input placeholder="Enter your phone number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Send OTP
        </Button>
      </form>
    </Form>
  );
}
