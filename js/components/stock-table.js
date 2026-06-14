/**
 * SITTA Vue Component: ba-stock-table
 * Manages inventory lists, dependent filtering options, sortings, tooltips on hover, addition and update procedures.
 */

Vue.component('ba-stock-table', {
  template: '#tpl-stock',
  props: {
    items: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      showFormTambah: false,
      formErr: '',
      editingItemKey: null, // Kode of the item currently being edited
      editForm: {
        kode: '',
        judul: '',
        Kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: 0,
        qty: 0,
        safety: 0
      },
      newBook: {
        kode: '',
        judul: '',
        Kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: null,
        qty: null,
        safety: null,
        catatanHTML: '',
        cover: '/assets/img/cover-ekonomi.svg' // default cover
      },
      filters: {
        upbjj: '',
        kategori: '',
        warningOnly: false
      },
      sorting: {
        key: 'judul', // 'judul', 'qty', 'harga'
        ascending: true
      },
      activeTooltip: null,
      tooltipStyle: {
        top: '0px',
        left: '0px'
      }
    };
  },
  watch: {
    'filters.upbjj': function (newUpbjj, oldUpbjj) {
      this.filters.kategori = '';
      console.log(`Watcher filters.upbjj: reset category filter because UPBJJ shifted from ${oldUpbjj} to ${newUpbjj}`);
    }
  },
  computed: {
    /**
     * Generates a unique list of UPBJJ (UT-daerah) areas based on the active inventory items
     */
    upbjjList() {
      const distinct = new Set();
      this.items.forEach(item => {
        if (item.upbjj) distinct.add(item.upbjj);
      });
      return Array.from(distinct).sort();
    },

    /**
     * Generates a dependent category list representing ONLY those categories available in the selected UPBJJ region
     */
    availableCategoriesForSelectedUpbjj() {
      if (!this.filters.upbjj) return [];
      const distinctCategories = new Set();
      this.items.forEach(item => {
        if (item.upbjj === this.filters.upbjj && item.Kategori) {
          distinctCategories.add(item.Kategori);
        }
      });
      return Array.from(distinctCategories).sort();
    },

    /**
     * Multi-step filter & sorting computed pipeline.
     * Handles filtering by UPBJJ, dependent category, and re-order triggers (qty < safety and qty == 0) dynamically.
     */
    filteredAndSortedItems() {
      let result = [...this.items];

      // 1. Filter by UPBJJ
      if (this.filters.upbjj) {
        result = result.filter(item => item.upbjj === this.filters.upbjj);
      }

      // 2. Filter by Category (dependent)
      if (this.filters.kategori) {
        result = result.filter(item => item.Kategori === this.filters.kategori);
      }

      // 3. Filter by Re-order Warning (qty < safety OR qty == 0)
      if (this.filters.warningOnly) {
        result = result.filter(item => item.qty < item.safety || item.qty === 0);
      }

      // 4. Sort results
      const k = this.sorting.key;
      const asc = this.sorting.ascending ? 1 : -1;
      
      result.sort((a, b) => {
        let valA = a[k];
        let valB = b[k];

        if (typeof valA === 'string') {
          return valA.localeCompare(valB) * asc;
        } else {
          // Numbers
          return ((valA || 0) - (valB || 0)) * asc;
        }
      });

      return result;
    }
  },
  methods: {
    toggleFormTambah() {
      this.showFormTambah = !this.showFormTambah;
      this.formErr = '';
    },

    resetFilters() {
      this.filters.upbjj = '';
      this.filters.kategori = '';
      this.filters.warningOnly = false;
    },

    /**
     * File upload handler supporting HP/Laptop image selection with base64 visualization
     */
    handleCoverUpload(e) {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        this.newBook.cover = event.target.result;
      };
      reader.readAsDataURL(file);
    },

    resetTambahForm() {
      this.newBook = {
        kode: '',
        judul: '',
        Kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: null,
        qty: null,
        safety: null,
        catatanHTML: '',
        cover: '/assets/img/cover-ekonomi.svg'
      };
      this.formErr = '';
    },

    /**
     * Submit form to insert a brand new stock book into parent state
     */
    submitTambahForm() {
      // Basic validations
      if (!this.newBook.kode || !this.newBook.judul || !this.newBook.Kategori || !this.newBook.upbjj || !this.newBook.lokasiRak) {
        this.formErr = 'Harap isi semua kolom wajib (Kode, Judul, Kategori, UPBJJ, dan Lokasi Rak).';
        return;
      }
      
      if (this.newBook.harga === null || this.newBook.harga < 0) {
        this.formErr = 'Harga buku tidak boleh kosong atau negatif.';
        return;
      }

      if (this.newBook.qty === null || this.newBook.qty < 0) {
        this.formErr = 'Jumlah stok awal tidak boleh kosong atau negatif.';
        return;
      }

      if (this.newBook.safety === null || this.newBook.safety < 0) {
        this.formErr = 'Jumlah safety stock tidak boleh kosong atau negatif.';
        return;
      }

      // Check if duplicate code exists
      const duplicate = this.items.some(item => item.kode.toLowerCase() === this.newBook.kode.toLowerCase());
      if (duplicate) {
        this.formErr = 'Buku dengan kode tersebut sudah terdaftar di sistem ERP.';
        return;
      }

      // Build fallback note if HTML notes is blank
      if (!this.newBook.catatanHTML) {
        this.newBook.catatanHTML = `<div class='text-xs space-y-1'><p class='font-bold text-[#002d72]'>Informasi Rak ${this.newBook.lokasiRak}:</p><p>Data baru tersimpan aman pada sistem logistik regional ${this.newBook.upbjj}.</p></div>`;
      }

      // If category has certain names, adapt nice cover vectors automatically unless customized
      if (this.newBook.cover === '/assets/img/cover-ekonomi.svg') {
        const cat = this.newBook.Kategori;
        if (cat === 'Sains dan Teknologi') this.newBook.cover = '/assets/img/cover-saintek.svg';
        else if (cat === 'Keguruan dan Ilmu Pendidikan') this.newBook.cover = '/assets/img/cover-pendidikan.svg';
        else if (cat === 'Hukum dan Sosial') this.newBook.cover = '/assets/img/cover-sosial.svg';
      }

      // Emit event to app.js wrapper
      this.$emit('create-stock', { ...this.newBook });
      
      // Reset
      this.resetTambahForm();
      this.showFormTambah = false;

      // Notify through Modal Access on root if possible
      if (this.$root.$refs.modal) {
        this.$root.$refs.modal.alertSuccess('Stok Ditambahkan', 'Buku baru berhasil ditambahkan ke inventaris database regional Anda!');
      }
    },

    /**
     * Inline update edit controls
     */
    initEdit(item) {
      this.editingItemKey = item.kode;
      this.editForm = { ...item };
    },

    saveEdit() {
      if (!this.editForm.judul || !this.editForm.Kategori || !this.editForm.upbjj || !this.editForm.lokasiRak) {
        alert('Data edit tidak boleh kosong!');
        return;
      }
      if (this.editForm.harga < 0 || this.editForm.qty < 0 || this.editForm.safety < 0) {
        alert('Nilai numerik tidak boleh negatif!');
        return;
      }

      this.$emit('update-stock', { ...this.editForm });
      this.editingItemKey = null;

      if (this.$root.$refs.modal) {
        this.$root.$refs.modal.alertSuccess('Stok Terkini', 'Informasi buku berhasil diperbarui dengan perubahan terbaru!');
      }
    },

    cancelEdit() {
      this.editingItemKey = null;
    },

    /**
     * Trigger confirmation deletion using the custom <app-modal>
     */
    requestDelete(item) {
      if (this.$root.$refs.modal) {
        this.$root.$refs.modal.confirmDelete(
          `Apakah Anda yakin ingin menghapus buku materi pokok <strong>[${item.kode}] - ${item.judul}</strong>?<br><br><span class="text-xs text-rose-500 font-semibold">*Tindakan ini tidak dapat dibatalkan.</span>`,
          () => {
            this.$emit('delete-stock', item.kode);
          }
        );
      } else {
        // Safe fallback in case modal is unmounted
        if (confirm(`Hapus ${item.judul}?`)) {
          this.$emit('delete-stock', item.kode);
        }
      }
    },

    /**
     * Coordinates the Hover tooltip notes on status cells
     */
    hoverItem(item, event) {
      // Find positioning boundary trigger
      const rect = event.currentTarget.getBoundingClientRect();
      // Position tooltip at top-left of the mouse target element
      this.tooltipStyle = {
        top: `${window.scrollY + rect.top - 85}px`,
        left: `${window.scrollX + rect.left - 45}px`
      };
      this.activeTooltip = item;
    },

    unhoverItem() {
      this.activeTooltip = null;
    }
  }
});
