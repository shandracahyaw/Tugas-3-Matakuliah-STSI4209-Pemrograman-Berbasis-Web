/**
 * SITTA Vue Component: ba-status-badge
 * Component used to display beautifully formatted statuses with pure vector SVGs.
 */

Vue.component('ba-status-badge', {
  template: '#tpl-badge',
  props: {
    mode: {
      type: String,
      default: 'stock' // 'stock' or 'do'
    },
    qty: {
      type: Number,
      default: 0
    },
    safety: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      default: 'proses' // 'selesai', 'gagal', 'transit', 'proses'
    }
  }
});