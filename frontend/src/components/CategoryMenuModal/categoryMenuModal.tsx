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
  const [isEditPressed, setIsEditPressed] = useState(false);
  const [isEditHovered, setIsEditHovered] = useState(false);
  const [isDeletePressed, setIsDeletePressed] = useState(false);
  const [isDeleteHovered, setIsDeleteHovered] = useState(false);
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
              className="flex flex-row justify-start items-center p-2"
              style={{
                backgroundColor:
                  isEditPressed || isEditHovered
                    ? colors.hover
                    : colors.secondary,
              }}
              onPress={() => {
                // TODO: Implement edit functionality
                setVisible(false);
              }}
              onPressIn={() => setIsEditPressed(true)}
              onPressOut={() => setIsEditPressed(false)}
              onHoverIn={() => setIsEditHovered(true)}
              onHoverOut={() => setIsEditHovered(false)}>
              <SvgIcon
                iconName="pencil_edit_01"
                size={16}
                color={colors.text}
              />
              <Text className="ml-2 text-center" style={{ color: colors.text }}>
                Edit
              </Text>
            </Pressable>
            <View className="h-px bg-neutral" />
            <Pressable
              className="flex flex-row justify-start items-center p-2"
              style={{
                backgroundColor:
                  isDeletePressed || isDeleteHovered
                    ? colors.hover
                    : colors.secondary,
              }}
              onPress={() => {
                // TODO: Implement delete functionality
                setVisible(false);
              }}
              onPressIn={() => setIsDeletePressed(true)}
              onPressOut={() => setIsDeletePressed(false)}
              onHoverIn={() => setIsDeleteHovered(true)}
              onHoverOut={() => setIsDeleteHovered(false)}>
              <SvgIcon iconName="trash" size={16} color={colors.text} />
              <Text className="ml-2 text-center" style={{ color: colors.text }}>
                Delete
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}
