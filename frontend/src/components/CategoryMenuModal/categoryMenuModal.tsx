import { View, Text, Modal, Pressable, Platform } from 'react-native';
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
          className="flex justify-center items-center p-1 m-1 w-6 h-6 rounded border-2 transition-transform transform cursor-pointer border-neutral"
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
        <Pressable
          className="flex-1 cursor-default"
          onPress={() => setVisible(false)}
          {...(Platform.OS === 'web' && {
            onContextMenu: (e: any) => {
              e.preventDefault();
              setVisible(false);
            },
          })}>
          <View
            className="absolute rounded-lg shadow-lg border border-neutral min-w-[180px] max-w-[280px] z-50 cursor-default"
            style={{
              left: Math.max(
                10,
                Math.min(
                  buttonPosition.x,
                  Platform.OS === 'web' ? window.innerWidth - 300 : 200
                )
              ),
              top: Math.max(10, buttonPosition.y + buttonPosition.height + 5),
              backgroundColor: colors.primary,
              borderColor: colors.neutral,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
              elevation: 5,
            }}>
            {/* Category info header */}
            <View
              className="px-3 py-2 border-b"
              style={{ borderBottomColor: colors.neutral }}>
              <Text
                className="text-sm font-medium truncate"
                style={{ color: colors.text }}
                numberOfLines={1}>
                {category.name}
              </Text>
            </View>

            {/* Menu items */}
            <View className="py-1">
              <Pressable
                className="flex flex-row items-center px-3 py-2 cursor-pointer"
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
                <Text className="ml-3 text-sm" style={{ color: colors.text }}>
                  Edit Category
                </Text>
              </Pressable>

              <Pressable
                className="flex flex-row items-center px-3 py-2 cursor-pointer"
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
                <SvgIcon iconName="trash" size={16} color="#ef4444" />
                <Text className="ml-3 text-sm" style={{ color: '#ef4444' }}>
                  Delete Category
                </Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}
