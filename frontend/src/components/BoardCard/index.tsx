import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Board } from '../../types/board';

interface BoardCardProps {
  board: Board;
  onPress: () => void;
  onOptionsPress: () => void;
  onEditPress: () => void;
  onDeletePress: () => void;
  onSharePress: () => void;
  showOptions: boolean;
}

const BoardCard: React.FC<BoardCardProps> = ({
  board,
  onPress,
  onOptionsPress,
  onEditPress,
  onDeletePress,
  onSharePress,
  showOptions,
}) => {
  return (
    <View className="relative flex flex-col justify-around w-40 min-w-[160px] h-24 p-2 m-2 border rounded-lg board-card bg-secondary border-accent hover:bg-accent transition-all duration-300">
      <Pressable
        onPress={onPress}
        onLongPress={onOptionsPress}
        className="flex-1">
        <Text className="text-lg font-semibold text-text">{board.name}</Text>
        <Text className="text-text-faded">{board.description}</Text>
      </Pressable>

      {/* Options Menu */}
      {showOptions && (
        <View className="absolute right-0 flex mt-1 mr-1 -top-3 z-10">
          <Pressable
            onPress={onEditPress}
            className="p-2 rounded bg-accent-2 text-text hover:bg-color-accent">
            <Text className="text-text">Edit</Text>
          </Pressable>
          <Pressable
            onPress={onDeletePress}
            className="p-2 ml-1 rounded bg-accent-2 text-text hover:bg-color-accent">
            <Text className="text-text">Delete</Text>
          </Pressable>
        </View>
      )}

      {/* Unread messages indicator */}
      {board.unreadCount && board.unreadCount > 0 && (
        <View className="absolute top-0 right-0 flex items-center justify-center w-6 h-6 text-xs text-white translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
          <Text className="text-xs text-white font-bold">
            {board.unreadCount > 99 ? '99+' : board.unreadCount}
          </Text>
        </View>
      )}
    </View>
  );
};

export default BoardCard;
