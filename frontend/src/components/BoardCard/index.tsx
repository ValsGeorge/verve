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
    <View className="relative">
      <Pressable
        onPress={onPress}
        onLongPress={onOptionsPress}
        className="w-40 h-24 p-4 m-2 border-2 rounded-lg bg-secondary border-accent hover:bg-hover transition-all duration-300">
        <View className="flex-1 justify-between">
          <Text className="text-lg font-semibold text-text" numberOfLines={2}>
            {board.name}
          </Text>
          <Text className="text-sm text-text-faded" numberOfLines={1}>
            {board.description || 'No description'}
          </Text>
        </View>

        {/* Unread messages indicator */}
        {board.unreadCount && board.unreadCount > 0 && (
          <View className="absolute top-0 right-0 w-6 h-6 bg-red-600 rounded-full justify-center items-center">
            <Text className="text-xs text-white font-bold">
              {board.unreadCount > 99 ? '99+' : board.unreadCount}
            </Text>
          </View>
        )}
      </Pressable>

      {/* Options Menu */}
      {showOptions && (
        <View className="absolute top-0 right-0 z-10 w-28 bg-primary rounded-lg shadow-lg border border-neutral">
          <Pressable
            onPress={onEditPress}
            className="p-2 mx-2 my-1 rounded hover:bg-accent">
            <Text className="text-text">Edit</Text>
          </Pressable>
          <Pressable
            onPress={onDeletePress}
            className="p-2 mx-2 my-1 rounded hover:bg-accent">
            <Text className="text-red-500">Delete</Text>
          </Pressable>
          <Pressable
            onPress={onSharePress}
            className="p-2 mx-2 my-1 rounded hover:bg-accent">
            <Text className="text-text">Share</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
};

export default BoardCard;
