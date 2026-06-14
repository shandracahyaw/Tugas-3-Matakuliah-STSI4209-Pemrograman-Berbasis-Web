/**
 * SITTA Vue Component: app-modal
 * Overlay dialog container for alerts and action confirmations.
 */

Vue.component('app-modal', {
  template: '#tpl-modal',
  data() {
    return {
      visible: false,
      options: {
        title: 'Konfirmasi',
        message: 'Apakah Anda yakin?',
        type: 'info', // 'info', 'success', 'danger'
        approveText: 'Ya, Lanjutkan',
        cancelText: 'Batal',
        showCancel: true,
        onApprove: null,
        onCancel: null
      }
    };
  },
  methods: {
    /**
     * Shows a dialog modal and resolves on choice or executes callbacks
     * @param {Object} customOptions 
     */
    show(customOptions) {
      this.options = {
        title: customOptions.title || 'Konfirmasi',
        message: customOptions.message || 'Apakah Anda yakin?',
        type: customOptions.type || 'info',
        approveText: customOptions.approveText || 'Ya, Lanjutkan',
        cancelText: customOptions.cancelText || 'Batal',
        showCancel: customOptions.showCancel !== undefined ? customOptions.showCancel : true,
        onApprove: customOptions.onApprove || null,
        onCancel: customOptions.onCancel || null
      };
      this.visible = true;

      // Bind Escape key to cancel
      window.addEventListener('keydown', this.handleEsc);
    },

    /**
     * Displays a quick deletion confirmation dialog
     */
    confirmDelete(message, onApprove) {
      this.show({
        title: 'Hapus Data',
        message: message,
        type: 'danger',
        approveText: 'Hapus Sekarang',
        cancelText: 'Jangan Hapus',
        showCancel: true,
        onApprove: onApprove
      });
    },

    /**
     * Displays a quick success message dialog
     */
    alertSuccess(title, message) {
      this.show({
        title: title || 'Berhasil',
        message: message,
        type: 'success',
        approveText: 'Tutup',
        showCancel: false
      });
    },

    handleApprove() {
      if (typeof this.options.onApprove === 'function') {
        this.options.onApprove();
      }
      this.close();
    },

    handleCancel() {
      if (typeof this.options.onCancel === 'function') {
        this.options.onCancel();
      }
      this.close();
    },

    close() {
      this.visible = false;
      window.removeEventListener('keydown', this.handleEsc);
    },

    handleEsc(e) {
      if (e.key === 'Escape') {
        this.handleCancel();
      }
    }
  },
  destroyed() {
    window.removeEventListener('keydown', this.handleEsc);
  }
});
