import React, { useState, useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';

interface TimerProps {
  boardId: string;
}

const Timer: React.FC<TimerProps> = ({ boardId }) => {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isIndividualTimer, setIsIndividualTimer] = useState(true);
  const [isIndividualTimerRunning, setIsIndividualTimerRunning] =
    useState(false);
  const [isBoardTimerRunning, setIsBoardTimerRunning] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isRunning) {
      interval = setInterval(() => {
        setTime((prevTime) => {
          if (prevTime <= 0) {
            setIsRunning(false);
            return 1500; // Reset to 25 minutes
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
  }, [isRunning]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startTimer = () => {
    if (time === 0) {
      setTime(1500); // 25 minutes
    }
    setIsRunning(true);
    if (isIndividualTimer) {
      setIsIndividualTimerRunning(true);
    } else {
      setIsBoardTimerRunning(true);
    }
  };

  const pauseTimer = () => {
    setIsRunning(false);
    setIsIndividualTimerRunning(false);
    setIsBoardTimerRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setIsIndividualTimerRunning(false);
    setIsBoardTimerRunning(false);
    setTime(0);
  };

  const switchTimerType = (type: 'individual' | 'board') => {
    setIsIndividualTimer(type === 'individual');
    setIsRunning(false);
    setIsIndividualTimerRunning(false);
    setIsBoardTimerRunning(false);
  };

  return (
    <View className="relative overflow-hidden w-[240px] h-[50vh] flex flex-col items-start justify-start">
      {/* Timer Container */}
      <View className="flex transition-transform duration-500">
        {/* Personal Timer */}
        <View className="flex flex-col items-center w-[240px]">
          <View className="flex flex-col items-center">
            <Text className="text-xl text-text">Personal Timer</Text>
          </View>
          {isBoardTimerRunning ? (
            <View>
              <Text className="text-xl text-red-500">
                Your timer is still running
              </Text>
              <Text className="text-xl text-red-500">{formatTime(time)}</Text>
            </View>
          ) : (
            <Text className="text-3xl text-text">{formatTime(time)}</Text>
          )}
          <View className="flex flex-row">
            <Pressable
              onPress={startTimer}
              className="px-3 py-2 m-1 text-lg rounded-lg border-2 transition-all duration-100 ease-linear bg-secondary text-text border-neutral hover:bg-hover"
              style={{ display: isIndividualTimerRunning ? 'none' : 'flex' }}>
              <Text className="text-green-500">▶</Text>
            </Pressable>
            <Pressable
              onPress={pauseTimer}
              className="px-3 py-2 m-1 text-lg rounded-lg border-2 transition-all duration-100 ease-linear bg-secondary text-text border-neutral hover:bg-hover"
              style={{ display: !isIndividualTimerRunning ? 'none' : 'flex' }}>
              <Text className="text-text">⏸</Text>
            </Pressable>
            <Pressable
              onPress={resetTimer}
              className="px-3 py-2 m-1 text-lg rounded-lg border-2 transition-all duration-100 ease-linear bg-secondary text-text border-neutral hover:bg-hover"
              style={{ display: !isIndividualTimerRunning ? 'none' : 'flex' }}>
              <Text className="text-red-500">⏹</Text>
            </Pressable>
            <Pressable
              onPress={() => {}}
              className="px-3 py-2 m-1 mr-2 text-lg rounded-lg border-2 transition-all duration-100 ease-linear bg-secondary text-text border-neutral hover:bg-hover">
              <Text className="text-text">⚙</Text>
            </Pressable>
          </View>
        </View>

        {/* Board Timer */}
        <View className="flex flex-col items-center w-[240px]">
          <View className="flex flex-col items-center">
            <Text className="text-xl text-text">Board Timer</Text>
          </View>
          {isIndividualTimerRunning ? (
            <View>
              <Text className="text-sm text-red-500">
                Your timer is still running
              </Text>
              <Text className="text-sm text-red-500">{formatTime(time)}</Text>
            </View>
          ) : (
            <Text className="text-3xl text-text">{formatTime(time)}</Text>
          )}
          <View className="flex flex-row">
            <Pressable
              onPress={startTimer}
              className="px-3 py-2 m-1 text-lg rounded-lg border-2 bg-secondary text-text border-neutral"
              style={{ display: isBoardTimerRunning ? 'none' : 'flex' }}>
              <Text className="text-text">▶</Text>
            </Pressable>
            <Pressable
              onPress={pauseTimer}
              className="px-3 py-2 m-1 text-lg rounded-lg border-2 bg-secondary text-text border-neutral"
              style={{ display: !isBoardTimerRunning ? 'none' : 'flex' }}>
              <Text className="text-text">⏸</Text>
            </Pressable>
            <Pressable
              onPress={resetTimer}
              className="px-3 py-2 m-1 text-lg rounded-lg border-2 bg-secondary text-text border-neutral">
              <Text className="text-text">⏹</Text>
            </Pressable>
            <Pressable
              onPress={() => {}}
              className="px-3 py-2 m-1 mr-2 text-lg rounded-lg border-2 bg-secondary text-text border-neutral">
              <Text className="text-text">⚙</Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Switch Timer Indicator */}
      <View className="flex justify-center items-start mt-4 w-[240px]">
        <Pressable
          onPress={() => switchTimerType('individual')}
          className={`w-4 h-4 mr-2 transition-all duration-200 border-2 rounded-full ${
            isIndividualTimer
              ? 'bg-hover border-hover'
              : 'bg-secondary border-neutral'
          }`}></Pressable>
        <Pressable
          onPress={() => switchTimerType('board')}
          className={`w-4 h-4 transition-all duration-200 border-2 rounded-full ${
            !isIndividualTimer
              ? 'bg-hover border-hover'
              : 'bg-secondary border-neutral'
          }`}></Pressable>
      </View>
    </View>
  );
};

export default Timer;
