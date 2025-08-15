'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import Image from 'next/image';
import { User, LogOut } from 'lucide-react';

interface HomePageProps {
  phoneNumber: string;
  selfieUrl: string;
  onRestart: () => void;
}

export default function HomePage({ phoneNumber, selfieUrl, onRestart }: HomePageProps) {
  return (
    <div className="text-center space-y-6">
      <Card>
        <CardContent className="p-6 flex flex-col items-center space-y-4">
          <div className="relative h-32 w-32 rounded-full overflow-hidden border-4 border-primary">
            <Image
              src={selfieUrl || "https://placehold.co/400x400.png"}
              alt="User selfie"
              layout="fill"
              objectFit="cover"
              data-ai-hint="person selfie"
            />
          </div>
          <div className="flex items-center space-x-2 text-muted-foreground">
            <User className="h-5 w-5" />
            <p className="font-mono text-lg">{phoneNumber}</p>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={onRestart} className="w-full">
            <LogOut className="mr-2 h-4 w-4" /> Log Out
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
