import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  Alert,
  Platform,
  useWindowDimensions,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { boardService } from '../../services/board.service';
import { Board } from '../../types/board';
import Navbar from '../navbar';
import BoardCard from '../../components/BoardCard';
import CreateBoardModal from '../../components/CreateBoardModal';

const MOBILE_WIDTH = 768;

const Boards = () => {
  const { width } = useWindowDimensions();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;
  const isMobile =
    Platform.OS === 'android' || Platform.OS === 'ios' || isWebMobile;

  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showBoardOptions, setShowBoardOptions] = useState<string | null>(null);

  const fetchBoards = useCallback(async () => {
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
  }, [showToast, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchBoards();
    }
  }, [isAuthenticated, fetchBoards]);

  const handleCreateBoard = async (boardData: {
    name: string;
    description?: string;
  }) => {
    try {
      await boardService.createBoard(boardData);
      showToast('Board created successfully', 'success');
      setShowCreateModal(false);
      fetchBoards();
    } catch (error) {
      console.error('Error creating board:', error);
      showToast('Failed to create board', 'error');
    }
  };

  const handleEditBoard = (board: Board) => {
    // TODO: Implement edit functionality
    console.log('Edit board:', board);
  };

  const handleDeleteBoard = (board: Board) => {
    Alert.alert(
      'Delete Board',
      `Are you sure you want to delete "${board.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await boardService.deleteBoard(board.id);
              showToast('Board deleted successfully', 'success');
              fetchBoards();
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
    router.push(`/board/${boardId}`);
  };

  const handleBoardOptions = (boardId: string) => {
    setShowBoardOptions(showBoardOptions === boardId ? null : boardId);
  };

  const handleShareBoard = async (board: Board) => {
    try {
      if (Platform.OS === 'web') {
        await navigator.clipboard.writeText(board.code);
        showToast('Board code copied to clipboard', 'success');
      } else {
        // For mobile, you might want to use a different sharing method
        showToast(`Board code: ${board.code}`, 'info');
      }
    } catch (error) {
      console.error('Error sharing board:', error);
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

      <View className={`flex ${isMobile ? 'flex-col' : 'flex-row'} flex-1`}>
        {/* Side panel - only show on desktop */}
        {!isMobile && (
          <View className="w-1/4 bg-secondary bg-opacity-20 rounded-md shadow-lg shadow-accent border-r border-accent">
            {/* Side panel content - can be used for filters, etc. */}
            <View className="p-4">
              <Text className="text-lg font-semibold text-text mb-2">
                Quick Actions
              </Text>
              <Pressable
                onPress={() => setShowCreateModal(true)}
                className="p-2 rounded-md bg-accent hover:bg-accent/80 mb-2">
                <Text className="text-text text-center">Create New Board</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Main panel */}
        <View className={`${isMobile ? 'flex-1' : 'flex-1'} p-4`}>
          <View className="flex flex-row justify-between items-center mb-4">
            <Text className="text-2xl font-semibold text-text">My Boards</Text>
            {isMobile && (
              <Pressable
                onPress={() => setShowCreateModal(true)}
                className="p-2 rounded-md bg-accent hover:bg-accent/80">
                <Text className="text-text text-sm">+ New</Text>
              </Pressable>
            )}
          </View>

          {loading ? (
            <View className="flex-1 justify-center items-center">
              <Text className="text-text">Loading boards...</Text>
            </View>
          ) : (
            <ScrollView
              className="flex-1"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}>
              {isMobile ? (
                // Mobile layout - vertical grid
                <View className="flex-1">
                  {boards.length === 0 ? (
                    <View className="flex-1 justify-center items-center p-8">
                      <Text className="text-text-faded text-center mb-4">
                        No boards yet. Create your first board to get started!
                      </Text>
                    </View>
                  ) : (
                    <View className="flex-row flex-wrap justify-between">
                      {boards.map((board) => (
                        <View key={board.id} className="w-[48%] mb-4">
                          <BoardCard
                            board={board}
                            onPress={() => handleNavigateToBoard(board.id)}
                            onOptionsPress={() => handleBoardOptions(board.id)}
                            onEditPress={() => handleEditBoard(board)}
                            onDeletePress={() => handleDeleteBoard(board)}
                            onSharePress={() => handleShareBoard(board)}
                            showOptions={showBoardOptions === board.id}
                          />
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ) : (
                // Desktop layout - horizontal scroll
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingRight: 20 }}>
                  <View className="flex-row space-x-4">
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
            </ScrollView>
          )}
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
