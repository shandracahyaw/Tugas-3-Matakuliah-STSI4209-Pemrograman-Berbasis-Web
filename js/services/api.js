/**
 * SITTA (Sistem Informasi Transaksi dan Transpor Bahan Ajar UT)
 * Data Service API
 */

const STORAGE_KEYS = {
  STOK: 'sitta_stok',
  PAKET: 'sitta_paket',
  DO_LIST: 'sitta_do_list'
};

const ApiService = {
  /**
   * Initializes state by fetching dataBahanAjar.json if localStorage is empty
   * @returns {Promise<Object>} The full active database
   */
  async initializeData() {
    try {
      // Check if localStorage has our data already
      const storedStok = localStorage.getItem(STORAGE_KEYS.STOK);
      const storedPaket = localStorage.getItem(STORAGE_KEYS.PAKET);
      const storedDO = localStorage.getItem(STORAGE_KEYS.DO_LIST);

      if (storedStok && storedPaket && storedDO) {
        let doListParsed = JSON.parse(storedDO);
        // Clean up DO2026-005 from user cache if existing
        doListParsed = doListParsed.filter(item => item.noDO !== 'DO2026-005');
        localStorage.setItem(STORAGE_KEYS.DO_LIST, JSON.stringify(doListParsed));

        return {
          stokBahanAjar: JSON.parse(storedStok),
          paketBahanAjar: JSON.parse(storedPaket),
          trackingDO: doListParsed
        };
      }

      // If not, fetch from dataBahanAjar.json
      const response = await fetch('/data/dataBahanAjar.json');
      if (!response.ok) {
        throw new Error(`Failed to fetch dataBahanAjar.json: ${response.statusText}`);
      }
      
      const rawData = await response.json();

      // Seed localStorage
      localStorage.setItem(STORAGE_KEYS.STOK, JSON.stringify(rawData.stokBahanAjar));
      localStorage.setItem(STORAGE_KEYS.PAKET, JSON.stringify(rawData.paketBahanAjar));
      localStorage.setItem(STORAGE_KEYS.DO_LIST, JSON.stringify(rawData.trackingDO));

      return rawData;
    } catch (error) {
      console.error('Error in ApiService.initializeData:', error);
      // Fallback simple mock if network fails
      return {
        stokBahanAjar: [],
        paketBahanAjar: [],
        trackingDO: []
      };
    }
  },

  /**
   * Save changes back to localStorage
   */
  saveStok(stokList) {
    localStorage.setItem(STORAGE_KEYS.STOK, JSON.stringify(stokList));
  },

  savePaket(paketList) {
    localStorage.setItem(STORAGE_KEYS.PAKET, JSON.stringify(paketList));
  },

  saveDOList(doList) {
    localStorage.setItem(STORAGE_KEYS.DO_LIST, JSON.stringify(doList));
  }
};

// Export ApiService globally for non-modular browser include
window.ApiService = ApiService;