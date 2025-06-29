import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { boardService } from '../../services/board.service';
import { Board } from '../../types/board';
import Navbar from '../navbar';
import BoardCard from '../../components/BoardCard';
import CreateBoardModal from '../../components/CreateBoardModal';
import { useThemeColors } from '../../hooks/useThemeColors';

const MOBILE_WIDTH = 768;

const Boards = () => {
  const { width } = useWindowDimensions();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const { colors } = useThemeColors();
  const router = useRouter();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;

  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showBoardOptions, setShowBoardOptions] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchBoards();
    }
  }, [isAuthenticated]);

  const fetchBoards = async () => {
    try {
      setLoading(true);
      const fetchedBoards = await boardService.getBoards();
      setBoards(fetchedBoards.sort((a, b) => a.order - b.order));
    } catch (error) {
      console.error('Error fetching boards:', error);
      showToast('Failed to load boards', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBoard = async (boardData: {
    name: string;
    description?: string;
  }) => {
    try {
      const newBoard = await boardService.createBoard(boardData);
      setBoards((prev) => [...prev, newBoard]);
      setShowCreateModal(false);
      showToast('Board created successfully', 'success');
    } catch (error) {
      console.error('Error creating board:', error);
      showToast('Failed to create board', 'error');
    }
  };

  const handleEditBoard = (board: Board) => {
    // TODO: Implement edit board functionality
    console.log('Edit board:', board);
  };

  const handleDeleteBoard = (board: Board) => {
    Alert.alert(
      'Delete Board',
      `Are you sure you want to delete "${board.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await boardService.deleteBoard(board.id);
              setBoards((prev) => prev.filter((b) => b.id !== board.id));
              showToast('Board deleted successfully', 'success');
            } catch (error) {
              console.error('Error deleting board:', error);
              showToast('Failed to delete board', 'error');
            }
          },
        },
      ]
    );
  };

  const handleNavigateToBoard = (boardId: string) => {
    router.push(`/board/${boardId}` as any);
  };

  const handleBoardOptions = (boardId: string) => {
    setShowBoardOptions(showBoardOptions === boardId ? null : boardId);
  };

  const handleShareBoard = async (board: Board) => {
    try {
      await navigator.clipboard.writeText(board.code);
      showToast('Board code copied to clipboard', 'success');
    } catch (error) {
      console.error('Error copying board code:', error);
      showToast('Failed to copy board code', 'error');
    }
  };

  if (!isAuthenticated) {
    return (
      <View className="flex-1 bg-primary">
        {Platform.OS === 'web' && !isWebMobile && <Navbar />}
        <View className="flex-1 justify-center items-center">
          <View className="p-8 rounded-lg border-2 shadow bg-secondary border-neutral shadow-neutral">
            <Text className="mb-4 text-2xl font-bold text-center text-text">
              Boards
            </Text>
            <Text className="text-center text-text-faded">
              Please log in to view your boards
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-primary">
      {Platform.OS === 'web' && !isWebMobile && <Navbar />}

      <View className="flex-1 p-4">
        {/* Only show header on mobile or web mobile */}
        {(Platform.OS !== 'web' || isWebMobile) && (
          <View className="flex-row items-center justify-between mb-6">
            <Text className="text-2xl font-semibold text-text">Boards</Text>
            <Pressable
              onPress={() => setShowCreateModal(true)}
              className="px-4 py-2 rounded-lg bg-accent hover:bg-hover">
              <Text className="text-text font-medium">Create Board</Text>
            </Pressable>
          </View>
        )}

        {loading ? (
          <View className="flex-1 justify-center items-center">
            <Text className="text-text">Loading boards...</Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="flex-1">
            <View className="flex-row space-x-4">
              {/* Create New Board Card */}
              <Pressable
                onPress={() => setShowCreateModal(true)}
                className="w-40 h-24 p-4 m-2 border-2 rounded-lg bg-secondary border-accent hover:bg-accent transition-all duration-300 justify-center items-center">
                <Text className="text-lg font-semibold text-text text-center">
                  Create New Board
                </Text>
              </Pressable>

              {/* Board Cards */}
              {boards.map((board) => (
                <BoardCard
                  key={board.id}
                  board={board}
                  onPress={() => handleNavigateToBoard(board.id)}
                  onOptionsPress={() => handleBoardOptions(board.id)}
                  onEditPress={() => handleEditBoard(board)}
                  onDeletePress={() => handleDeleteBoard(board)}
                  onSharePress={() => handleShareBoard(board)}
                  showOptions={showBoardOptions === board.id}
                />
              ))}
            </View>
          </ScrollView>
        )}
      </View>

      <CreateBoardModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateBoard}
      />
    </View>
  );
};

export default Boards;
