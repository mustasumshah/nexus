import React, { useState, useEffect } from 'react';
import { Joyride, Step, CallBackProps, STATUS } from 'react-joyride';

export const PlatformWalkthrough: React.FC = () => {
  const [run, setRun] = useState(false);

  useEffect(() => {
    // Only run if they haven't seen it
    const hasSeenTour = localStorage.getItem('nexus_tour_seen');
    if (!hasSeenTour) {
      setRun(true);
    }
  }, []);

  const steps: Step[] = [
    {
      target: 'body',
      placement: 'center',
      content: 'Welcome to the Nexus Platform! Let\'s take a quick tour of the new features.',
      disableBeacon: true,
    },
    {
      target: '.nav-dashboard',
      content: 'Your Dashboard gives you a quick overview of your activities, including upcoming meetings.',
    },
    {
      target: '.nav-calendar',
      content: 'Manage your availability slots and meetings with the new Calendar.',
    },
    {
      target: '.nav-documents',
      content: 'The Document Chamber allows you to preview and electronically sign contracts securely.',
    },
    {
      target: '.nav-payments',
      content: 'Handle deal funding and view transaction history in the new Payments section.',
    },
    {
      target: '.nav-video',
      content: 'Collaborate with investors and startups seamlessly via built-in WebRTC Video Calls.',
    }
  ];

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status } = data;
    const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];

    if (finishedStatuses.includes(status)) {
      setRun(false);
      localStorage.setItem('nexus_tour_seen', 'true');
    }
  };

  return (
    <Joyride
      callback={handleJoyrideCallback}
      continuous
      hideCloseButton
      run={run}
      scrollToFirstStep
      showProgress
      showSkipButton
      steps={steps}
      styles={{
        options: {
          zIndex: 10000,
          primaryColor: '#0ea5e9', // primary-500
          textColor: '#1e293b', // gray-800
        },
      }}
    />
  );
};
