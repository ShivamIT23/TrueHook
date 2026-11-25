import { create } from "zustand";

export interface UIState {
  // Sidebar state
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;

  // Active delivery drawer / modal inspection
  activeDeliveryModalId: string | null;
  openDeliveryModal: (deliveryId: string) => void;
  closeDeliveryModal: () => void;

  // Quick modals state
  isCreateEndpointModalOpen: boolean;
  openCreateEndpointModal: () => void;
  closeCreateEndpointModal: () => void;

  isPublishEventModalOpen: boolean;
  openPublishEventModal: () => void;
  closePublishEventModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  // Sidebar
  isSidebarCollapsed: false,
  toggleSidebar: () =>
    set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
  setSidebarCollapsed: (collapsed: boolean) =>
    set({ isSidebarCollapsed: collapsed }),

  // Delivery Modal Inspection
  activeDeliveryModalId: null,
  openDeliveryModal: (deliveryId: string) =>
    set({ activeDeliveryModalId: deliveryId }),
  closeDeliveryModal: () => set({ activeDeliveryModalId: null }),

  // Create Endpoint Modal
  isCreateEndpointModalOpen: false,
  openCreateEndpointModal: () => set({ isCreateEndpointModalOpen: true }),
  closeCreateEndpointModal: () => set({ isCreateEndpointModalOpen: false }),

  // Publish Event Modal
  isPublishEventModalOpen: false,
  openPublishEventModal: () => set({ isPublishEventModalOpen: true }),
  closePublishEventModal: () => set({ isPublishEventModalOpen: false }),
}));
