import React, { useState, useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useThemedTw } from '../../hooks/useThemedTw';

interface TimerProps {
  boardId: string;
}

const Timer: React.FC<TimerProps> = ({ boardId }) => {
  const tw = useThemedTw();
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

    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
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
    <View
      style={tw`relative overflow-hidden w-60 h-1/2 flex flex-col items-start justify-start`}>
      {/* Timer Container */}
      <View style={tw`flex`}>
        {/* Personal Timer */}
        <View style={tw`flex flex-col items-center w-60`}>
          <View style={tw`flex flex-col items-center`}>
            <Text style={tw`text-xl text-text`}>Personal Timer</Text>
          </View>
          {isBoardTimerRunning ? (
            <View>
              <Text style={tw`text-xl text-red-500`}>
                Your timer is still running
              </Text>
              <Text style={tw`text-xl text-red-500`}>{formatTime(time)}</Text>
            </View>
          ) : (
            <Text style={tw`text-3xl text-text`}>{formatTime(time)}</Text>
          )}
          <View style={tw`flex flex-row`}>
            <Pressable
              onPress={startTimer}
              style={[
                tw`px-3 py-2 m-1 text-lg border-2 rounded-lg bg-secondary text-text border-neutral`,
                { display: isIndividualTimerRunning ? 'none' : 'flex' },
              ]}>
              <Text style={tw`text-green-500`}>▶</Text>
            </Pressable>
            <Pressable
              onPress={pauseTimer}
              style={[
                tw`px-3 py-2 m-1 text-lg border-2 rounded-lg bg-secondary text-text border-neutral`,
                { display: !isIndividualTimerRunning ? 'none' : 'flex' },
              ]}>
              <Text style={tw`text-text`}>⏸</Text>
            </Pressable>
            <Pressable
              onPress={resetTimer}
              style={[
                tw`px-3 py-2 m-1 text-lg border-2 rounded-lg bg-secondary text-text border-neutral`,
                { display: !isIndividualTimerRunning ? 'none' : 'flex' },
              ]}>
              <Text style={tw`text-red-500`}>⏹</Text>
            </Pressable>
            <Pressable
              onPress={() => {}}
              style={tw`px-3 py-2 m-1 mr-2 text-lg border-2 rounded-lg bg-secondary text-text border-neutral`}>
              <Text style={tw`text-text`}>⚙</Text>
            </Pressable>
          </View>
        </View>

        {/* Board Timer */}
        <View style={tw`flex flex-col items-center w-60`}>
          <View style={tw`flex flex-col items-center`}>
            <Text style={tw`text-xl text-text`}>Board Timer</Text>
          </View>
          {isIndividualTimerRunning ? (
            <View>
              <Text style={tw`text-sm text-red-500`}>
                Your timer is still running
              </Text>
              <Text style={tw`text-sm text-red-500`}>{formatTime(time)}</Text>
            </View>
          ) : (
            <Text style={tw`text-3xl text-text`}>{formatTime(time)}</Text>
          )}
          <View style={tw`flex flex-row`}>
            <Pressable
              onPress={startTimer}
              style={[
                tw`px-3 py-2 m-1 text-lg border-2 rounded-lg bg-secondary text-text border-neutral`,
                { display: isBoardTimerRunning ? 'none' : 'flex' },
              ]}>
              <Text style={tw`text-text`}>▶</Text>
            </Pressable>
            <Pressable
              onPress={pauseTimer}
              style={[
                tw`px-3 py-2 m-1 text-lg border-2 rounded-lg bg-secondary text-text border-neutral`,
                { display: !isBoardTimerRunning ? 'none' : 'flex' },
              ]}>
              <Text style={tw`text-text`}>⏸</Text>
            </Pressable>
            <Pressable
              onPress={resetTimer}
              style={tw`px-3 py-2 m-1 text-lg border-2 rounded-lg bg-secondary text-text border-neutral`}>
              <Text style={tw`text-text`}>⏹</Text>
            </Pressable>
            <Pressable
              onPress={() => {}}
              style={tw`px-3 py-2 m-1 mr-2 text-lg border-2 rounded-lg bg-secondary text-text border-neutral`}>
              <Text style={tw`text-text`}>⚙</Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Switch Timer Indicator */}
      <View style={tw`flex justify-center items-start mt-4 w-60`}>
        <Pressable
          onPress={() => switchTimerType('individual')}
          style={tw`w-4 h-4 mr-2 border-2 rounded-full ${
            isIndividualTimer
              ? 'bg-hover border-hover'
              : 'bg-secondary border-neutral'
          }`}></Pressable>
        <Pressable
          onPress={() => switchTimerType('board')}
          style={tw`w-4 h-4 border-2 rounded-full ${
            !isIndividualTimer
              ? 'bg-hover border-hover'
              : 'bg-secondary border-neutral'
          }`}></Pressable>
      </View>
    </View>
  );
};

export default Timer;
