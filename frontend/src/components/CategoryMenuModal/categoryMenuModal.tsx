import { View, Text, Modal, Pressable } from 'react-native';
import React, { useState, useRef } from 'react';
import { Category } from '../../types/category';
import { useThemeColors } from '../../hooks/useThemeColors';
import SvgIcon from '../svg';

export default function CategoryMenuModal({
  category,
}: {
  category: Category;
}) {
  const [visible, setVisible] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { colors } = useThemeColors();
  const [buttonPosition, setButtonPosition] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });
  const buttonRef = useRef<View>(null);

  const handleEdit = () => {
    if (buttonRef.current) {
      buttonRef.current.measure((x, y, width, height, pageX, pageY) => {
        setButtonPosition({ x: pageX, y: pageY, width, height });
        setVisible(true);
      });
    }
  };

  return (
    <>
      <View ref={buttonRef}>
        <Pressable
          className="flex justify-center items-center p-1 m-1 w-6 h-6 rounded border-2 transition-transform transform border-neutral"
          style={{
            backgroundColor:
              isPressed || isHovered ? colors.accent : colors.secondary,
          }}
          onPress={handleEdit}
          onPressIn={() => setIsPressed(true)}
          onPressOut={() => setIsPressed(false)}
          onHoverIn={() => setIsHovered(true)}
          onHoverOut={() => setIsHovered(false)}>
          <Text style={{ color: colors.text }}>
            <SvgIcon iconName="dashed_3_lines" size={20} color={colors.text} />
          </Text>
        </Pressable>
      </View>

      <Modal
        visible={visible}
        onRequestClose={() => setVisible(false)}
        transparent={true}
        animationType="fade">
        <Pressable className="flex-1" onPress={() => setVisible(false)}>
          <View
            className="absolute rounded-lg shadow-lg border border-neutral min-w-[120px] z-50"
            style={{
              left: buttonPosition.x,
              top: buttonPosition.y + buttonPosition.height + 5,
              backgroundColor: colors.primary,
              borderColor: colors.neutral,
            }}>
            <Pressable
              style={({ pressed, hovered }) => ({
                paddingHorizontal: 16,
                paddingVertical: 12,
                backgroundColor: pressed
                  ? colors.hover
                  : hovered
                    ? colors.hover
                    : 'transparent',
              })}
              onPress={() => {
                // TODO: Implement edit functionality
                setVisible(false);
              }}>
              <Text className="text-center" style={{ color: colors.text }}>
                Edit
              </Text>
            </Pressable>
            <View className="h-px bg-neutral" />
            <Pressable
              style={({ pressed, hovered }) => ({
                paddingHorizontal: 16,
                paddingVertical: 12,
                backgroundColor: pressed
                  ? colors.hover
                  : hovered
                    ? colors.hover
                    : 'transparent',
              })}
              onPress={() => {
                // TODO: Implement delete functionality
                setVisible(false);
              }}>
              <Text className="text-center" style={{ color: colors.text }}>
                Delete
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}
