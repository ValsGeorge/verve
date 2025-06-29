import React, { useState, useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';

interface TimerProps {
  boardId: string;
}

const Timer: React.FC<TimerProps> = ({ boardId }) => {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [timerType, setTimerType] = useState<'work' | 'break'>('work');

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isRunning) {
      interval = setInterval(() => {
        setTime((prevTime) => {
          if (prevTime <= 0) {
            setIsRunning(false);
            setTimerType(timerType === 'work' ? 'break' : 'work');
            return timerType === 'work' ? 300 : 1500; // 5 min break, 25 min work
          }
          return prevTime - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isRunning, timerType]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startTimer = () => {
    if (time === 0) {
      setTime(timerType === 'work' ? 1500 : 300); // 25 min work, 5 min break
    }
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTime(0);
  };

  const switchTimerType = (type: 'work' | 'break') => {
    setTimerType(type);
    setIsRunning(false);
    setTime(type === 'work' ? 1500 : 300);
  };

  return (
    <View className="flex-1 items-center justify-center p-4">
      <Text className="text-xl font-bold text-text mb-4">
        {timerType === 'work' ? 'Work Timer' : 'Break Timer'}
      </Text>

      <Text className="text-4xl font-mono text-text mb-6">
        {formatTime(time)}
      </Text>

      <View className="flex-row space-x-2 mb-6">
        {!isRunning ? (
          <Pressable
            onPress={startTimer}
            className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700">
            <Text className="text-white font-medium">Start</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={pauseTimer}
            className="px-4 py-2 rounded-lg bg-yellow-600 hover:bg-yellow-700">
            <Text className="text-white font-medium">Pause</Text>
          </Pressable>
        )}

        <Pressable
          onPress={resetTimer}
          className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700">
          <Text className="text-white font-medium">Reset</Text>
        </Pressable>
      </View>

      <View className="flex-row space-x-4">
        <Pressable
          onPress={() => switchTimerType('work')}
          className={`px-3 py-2 rounded-lg ${
            timerType === 'work' ? 'bg-accent' : 'bg-neutral'
          }`}>
          <Text className="text-text text-sm">Work</Text>
        </Pressable>

        <Pressable
          onPress={() => switchTimerType('break')}
          className={`px-3 py-2 rounded-lg ${
            timerType === 'break' ? 'bg-accent' : 'bg-neutral'
          }`}>
          <Text className="text-text text-sm">Break</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default Timer;
