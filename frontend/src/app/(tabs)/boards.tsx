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
      <View className="w-screen h-full bg-primary text-text">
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
    <View className="w-screen h-full bg-primary text-text">
      {Platform.OS === 'web' && !isWebMobile && <Navbar />}

      <View className="flex flex-row">
        <View className="w-1/4 side-panel">
          {/* Side panel content remains the same */}
        </View>
        <View className="w-full main-panel">
          <View className="flex flex-row items-center justify-between">
            <Text className="text-2xl font-semibold text-text">Boards</Text>
          </View>
          <View className="flex flex-row items-center p-2 space-x-2 overflow-x-auto whitespace-nowrap">
            {/* Create New Board */}
            <Pressable
              onPress={() => setShowCreateModal(true)}
              className="relative flex flex-col justify-around w-40 h-24 p-2 m-2 transition-all duration-300 border rounded-lg board-card bg-secondary border-accent hover:bg-accent">
              <Text className="text-lg font-semibold cursor-pointer">
                Create New Board
              </Text>
            </Pressable>

            <View className="flex flex-row items-center p-2 overflow-x-auto whitespace-nowrap test">
              {/* Board Cards */}
              {loading ? (
                <View className="flex-1 justify-center items-center">
                  <Text className="text-text">Loading boards...</Text>
                </View>
              ) : (
                boards.map((board) => (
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
                ))
              )}
            </View>
          </View>
        </View>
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
