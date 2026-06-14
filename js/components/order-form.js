/**
 * SITTA Vue Component: order-form
 * Component used to input mock book subscription registrations and compile beautiful electronic UT invoices.
 */

Vue.component('order-form', {
  template: '#tpl-order',
  props: {
    paket: {
      type: Array,
      required: true
    },
    ekspedisi: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      orderErr: '',
      activeInvoice: null,
      order: {
        nim: '',
        nama: '',
        prodi: 'S1 Manajemen',
        paketId: '',
        ekspedisi: '',
        daerah: ''
      }
    };
  },
  methods: {
    resetOrder() {
      this.order = {
        nim: '',
        nama: '',
        prodi: 'S1 Manajemen',
        paketId: '',
        ekspedisi: '',
        daerah: ''
      };
      this.orderErr = '';
      this.activeInvoice = null;
    },

    cancelInvoice() {
      this.activeInvoice = null;
    },

    /**
     * Translates local calendar clock dates to standard Indonesian words
     */
    getCurrentDateFormatted() {
      const now = new Date();
      const dd = now.getDate();
      const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      const mm = months[now.getMonth()];
      const yyyy = now.getFullYear();
      return `${dd} ${mm} ${yyyy}`;
    },

    /**
     * Validates active inputs and renders the electronic invoice card preview
     */
    generateOrder() {
      if (!this.order.nim || !this.order.nama || !this.order.paketId || !this.order.ekspedisi || !this.order.daerah) {
        this.orderErr = 'Harap lengkapi semua isian draf pemesanan (NIM, Nama, Paket, Ekspedisi, dan UPBJJ Daerah).';
        this.activeInvoice = null;
        return;
      }

      this.orderErr = '';

      // Find selected package details
      const selectedPaket = this.paket.find(p => p.id === this.order.paketId);
      if (!selectedPaket) {
        this.orderErr = 'Paket bahan ajar salah atau tidak valid.';
        return;
      }

      // Compile unique Invoice Serial
      const timestamp = String(Date.now()).slice(-5);
      const noInv = `${new Date().getFullYear()}${timestamp}`;

      this.activeInvoice = {
        noInv: noInv,
        nim: this.order.nim.trim(),
        nama: this.order.nama.trim(),
        prodi: this.order.prodi,
        paketId: this.order.paketId,
        paketName: selectedPaket.nama,
        items: selectedPaket.items,
        totalHarga: selectedPaket.harga,
        ekspedisi: this.order.ekspedisi,
        daerah: this.order.daerah,
        tanggal: this.getCurrentDateFormatted()
      };
    },

    /**
     * Compiles standard Delivery Order tracking record and emits to the app.js state
     */
    checkoutAndSave() {
      if (!this.activeInvoice) return;

      const newDO = {
        nim: this.activeInvoice.nim,
        nama: this.activeInvoice.nama,
        ekspedisi: this.activeInvoice.ekspedisi,
        daerah: this.activeInvoice.daerah,
        paketId: this.activeInvoice.paketId,
        tanggalKirim: this.activeInvoice.tanggal, // defaults to today's indonesian date
        totalHarga: this.activeInvoice.totalHarga,
        status: 'proses' // Default is Yellow (Baru Diproses)
      };

      // Emit "created" event, passing compiled DO data details
      // In high-level component (app.js), this event will call handleNewDO
      this.$emit('created', newDO);

      // Save alert using custom modal in base wrapper
      if (this.$root.$refs.modal) {
        this.$root.$refs.modal.alertSuccess(
          'Pesanan Disimpan', 
          'Terima kasih! Pemesanan Bahan Ajar berhasil diproses. Invoice resmi diterbitkan dan status Delivery Order (DO) otomatis masuk di daftar pelacakan.'
        );
      }

      // Reset
      this.resetOrder();
    }
  }
});