import { useEffect, useMemo, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  addItem,
  deleteItem,
  ItemStatus,
  LostFoundItem,
  subscribeToItems,
  toggleItemStatus,
  updateItem,
} from "../../services/itemService";

type FilterOption = "All" | ItemStatus;

export default function HomeScreen() {
  // Cloud data state
  const [items, setItems] = useState<LostFoundItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<FilterOption>("All");

  // Modal and form state
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [contact, setContact] = useState<string>("");
  const [status, setStatus] = useState<ItemStatus>("Lost");
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Subscribe to real-time Firestore updates on mount
  useEffect(() => {
    const unsubscribe = subscribeToItems(
      (data: LostFoundItem[]) => {
        setItems(data);
        setLoading(false);
      },
      (error: Error) => {
        console.error("Firestore Listener Error:", error);

        Alert.alert("Connection Error", "Could not sync with Firebase.");

        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  // Filtered list based on selected tab
  const filteredItems = useMemo(() => {
    if (filter === "All") return items;

    return items.filter((item) => item.status === filter);
  }, [items, filter]);

  // Count Lost and Found items
  const lostCount = items.filter((i) => i.status === "Lost").length;

  const foundCount = items.filter((i) => i.status === "Found").length;

  // Open modal for creating a new item
  const openCreateModal = () => {
    setEditingId(null);
    setTitle("");
    setLocation("");
    setContact("");
    setStatus("Lost");
    setModalVisible(true);
  };

  // Open modal for editing an existing item
  const openEditModal = (item: LostFoundItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setLocation(item.location);
    setContact(item.contact);
    setStatus(item.status);
    setModalVisible(true);
  };

  // Save new or updated item
  const handleSave = async () => {
    if (!title.trim() || !location.trim() || !contact.trim()) {
      Alert.alert("Missing Fields", "Please fill in all fields before saving.");
      return;
    }

    try {
      setSubmitting(true);

      if (editingId) {
        await updateItem(editingId, {
          title,
          location,
          contact,
          status,
        });
      } else {
        await addItem({
          title,
          location,
          contact,
          status,
        });
      }

      setModalVisible(false);
    } catch (error) {
      console.error("Save Error:", error);
      Alert.alert("Error", "Failed to save item to Firebase.");
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle item status
  const handleToggleStatus = async (item: LostFoundItem) => {
    try {
      await toggleItemStatus(item.id, item.status);
    } catch (error) {
      console.error("Toggle Error:", error);
      Alert.alert("Error", "Could not update status.");
    }
  };

  // Delete item with confirmation
  const handleDelete = (item: LostFoundItem) => {
    Alert.alert(
      "Delete Notice",
      `Are you sure you want to delete "${item.title}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteItem(item.id);
            } catch (error) {
              console.error("Delete Error:", error);
              Alert.alert("Error", "Could not delete item.");
            }
          },
        },
      ],
    );
  };

  // Render each item in the FlatList
  const renderItem = ({ item }: { item: LostFoundItem }) => {
    const isLost = item.status === "Lost";

    return (
      <View style={styles.itemCard}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemTitle}>{item.title}</Text>

          <View
            style={[
              styles.statusBadge,
              isLost ? styles.lostBadge : styles.foundBadge,
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                isLost ? styles.lostText : styles.foundText,
              ]}
            >
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={17} color="#8B95A5" />
          <Text style={styles.detailText}>{item.location}</Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="call-outline" size={16} color="#8B95A5" />
          <Text style={styles.detailText}>{item.contact}</Text>
        </View>

        <View style={styles.cardDivider} />

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.toggleButton}
            onPress={() => handleToggleStatus(item)}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={15}
              color="#3978D8"
            />
            <Text style={styles.toggleButtonText}>
              {isLost ? "Mark as Found" : "Mark as Lost"}
            </Text>
          </TouchableOpacity>

          <View style={styles.rightActions}>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => openEditModal(item)}
            >
              <Ionicons name="create-outline" size={19} color="#64748B" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDelete(item)}
            >
              <Ionicons name="trash-outline" size={18} color="#D95353" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Dashboard Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Campus Lost & Found</Text>

          <Text style={styles.headerSubtitle}>
            Live Cloud Sync via Firebase
          </Text>
        </View>

        <TouchableOpacity style={styles.postButton} onPress={openCreateModal}>
          <Ionicons name="add" size={24} color="#FFFFFF" />
          <Text style={styles.postButtonText}>Post</Text>
        </TouchableOpacity>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <View style={styles.lostSummary}>
          <Text style={styles.lostCount}>{lostCount}</Text>
          <Text style={styles.summaryLabel}>Lost Items</Text>
        </View>

        <View style={styles.foundSummary}>
          <Text style={styles.foundCount}>{foundCount}</Text>
          <Text style={styles.summaryLabel}>Found Items</Text>
        </View>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        {(["All", "Lost", "Found"] as FilterOption[]).map((option) => (
          <TouchableOpacity
            key={option}
            style={[
              styles.filterButton,
              filter === option && styles.activeFilter,
            ]}
            onPress={() => setFilter(option)}
          >
            <Text
              style={[
                styles.filterText,
                filter === option && styles.activeFilterText,
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Real-Time Item List */}
      {loading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#2864E8" />
          <Text style={styles.emptySubtitle}>Loading items...</Text>
        </View>
      ) : filteredItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="cloud-done-outline" size={46} color="#CBD5E1" />

          <Text style={styles.emptyTitle}>No items posted yet</Text>

          <Text style={styles.emptySubtitle}>
            Tap "+ Post" to add the first notice to Firebase.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Create / Edit Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? "Edit Notice" : "Post New Notice"}
              </Text>

              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={25} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Status Selection */}
            <Text style={styles.inputLabel}>Status</Text>

            <View style={styles.statusSelector}>
              <TouchableOpacity
                style={[
                  styles.statusOption,
                  status === "Lost" && styles.selectedLost,
                ]}
                onPress={() => setStatus("Lost")}
              >
                <Text
                  style={[
                    styles.statusOptionText,
                    status === "Lost" && styles.selectedStatusText,
                  ]}
                >
                  Lost
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.statusOption,
                  status === "Found" && styles.selectedFound,
                ]}
                onPress={() => setStatus("Found")}
              >
                <Text
                  style={[
                    styles.statusOptionText,
                    status === "Found" && styles.selectedStatusText,
                  ]}
                >
                  Found
                </Text>
              </TouchableOpacity>
            </View>

            {/* Item Name */}
            <Text style={styles.inputLabel}>Item Name</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter item name"
              placeholderTextColor="#94A3B8"
              value={title}
              onChangeText={setTitle}
            />

            {/* Location */}
            <Text style={styles.inputLabel}>Location</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter location"
              placeholderTextColor="#94A3B8"
              value={location}
              onChangeText={setLocation}
            />

            {/* Contact Number */}
            <Text style={styles.inputLabel}>Contact Number</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter contact number"
              placeholderTextColor="#94A3B8"
              value={contact}
              onChangeText={setContact}
              keyboardType="phone-pad"
            />

            {/* Save Button */}
            <TouchableOpacity
              style={[styles.saveButton, submitting && styles.disabledButton]}
              onPress={handleSave}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>
                  {editingId ? "Update Notice" : "Publish to Cloud"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#172033",
  },

  headerSubtitle: {
    fontSize: 11,
    color: "#8993A3",
    marginTop: 4,
  },

  postButton: {
    backgroundColor: "#2864E8",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 13,
  },

  postButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },

  summaryContainer: {
    flexDirection: "row",
    marginHorizontal: 18,
    gap: 12,
    marginBottom: 17,
  },

  lostSummary: {
    flex: 1,
    backgroundColor: "#FFF1F1",
    paddingVertical: 15,
    alignItems: "center",
    borderRadius: 15,
  },

  foundSummary: {
    flex: 1,
    backgroundColor: "#EFFBF3",
    paddingVertical: 15,
    alignItems: "center",
    borderRadius: 15,
  },

  lostCount: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#D92D36",
  },

  foundCount: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#16A05A",
  },

  summaryLabel: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
  },

  filterContainer: {
    flexDirection: "row",
    paddingHorizontal: 18,
    gap: 8,
    marginBottom: 12,
  },

  filterButton: {
    paddingHorizontal: 17,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: "#E8EDF4",
  },

  activeFilter: {
    backgroundColor: "#172033",
  },

  filterText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },

  activeFilterText: {
    color: "#FFFFFF",
  },

  listContent: {
    paddingHorizontal: 17,
    paddingTop: 5,
    paddingBottom: 20,
  },

  itemCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 15,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: "#E8ECF1",
    elevation: 2,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },

  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  itemTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#263244",
    flex: 1,
    marginRight: 8,
  },

  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },

  lostBadge: {
    backgroundColor: "#FCE8E8",
  },

  foundBadge: {
    backgroundColor: "#E5F8EC",
  },

  statusBadgeText: {
    fontSize: 10,
    fontWeight: "600",
  },

  lostText: {
    color: "#D95353",
  },

  foundText: {
    color: "#1C9C58",
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 7,
  },

  detailText: {
    fontSize: 12,
    color: "#64748B",
  },

  cardDivider: {
    height: 1,
    backgroundColor: "#EEF1F5",
    marginVertical: 12,
  },

  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  toggleButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F6FD",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 7,
    gap: 4,
  },

  toggleButtonText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#3978D8",
  },

  rightActions: {
    flexDirection: "row",
    gap: 8,
  },

  editButton: {
    backgroundColor: "#F1F4F9",
    padding: 8,
    borderRadius: 8,
  },

  deleteButton: {
    backgroundColor: "#FFF0F0",
    padding: 8,
    borderRadius: 8,
  },

  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
  },

  emptyTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
    marginTop: 16,
  },

  emptySubtitle: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 8,
    textAlign: "center",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.48)",
    justifyContent: "flex-end",
  },

  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 23,
    paddingBottom: 30,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#263244",
  },

  inputLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 8,
  },

  statusSelector: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },

  statusOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D8DEE8",
    alignItems: "center",
  },

  selectedLost: {
    backgroundColor: "#DC2626",
    borderColor: "#DC2626",
  },

  selectedFound: {
    backgroundColor: "#16A05A",
    borderColor: "#16A05A",
  },

  statusOptionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },

  selectedStatusText: {
    color: "#FFFFFF",
  },

  input: {
    backgroundColor: "#F7F9FC",
    borderWidth: 1,
    borderColor: "#D8DEE8",
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 12,
    color: "#263244",
    marginBottom: 17,
  },

  saveButton: {
    backgroundColor: "#2864E8",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 2,
  },

  disabledButton: {
    opacity: 0.6,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
  },
});
