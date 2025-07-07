import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { DragDropProvider } from '../DragDropContext';
import { DragEndEvent } from '@dnd-kit/core';

const DragDropDemo: React.FC = () => {
  const [items, setItems] = useState([
    { id: '1', content: 'Item 1' },
    { id: '2', content: 'Item 2' },
    { id: '3', content: 'Item 3' },
  ]);

  const handleDragEnd = (event: DragEndEvent) => {
    console.log('Drag ended:', event);
  };

  return (
    <DragDropProvider onDragEnd={handleDragEnd}>
      <View className="p-4">
        <Text className="mb-4 text-xl font-bold">Drag and Drop Demo</Text>
        <View className="space-y-2">
          {items.map((item) => (
            <Pressable key={item.id} className="p-3 bg-blue-500 rounded-lg">
              <Text className="text-white">{item.content}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </DragDropProvider>
  );
};

export default DragDropDemo;
