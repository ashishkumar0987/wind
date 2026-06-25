import { useSyncExternalStore } from 'react'

let current = localStorage.getItem('senvion_active_variant') || '2XM'

// Ye function button click karne par call hoga
window.setSenvionVariant = (v) => {
  current = v
  localStorage.setItem('senvion_active_variant', v)
  window.dispatchEvent(new Event('senvion_variant_change'))
}

function subscribe(cb) {
  window.addEventListener('senvion_variant_change', cb)
  return () => window.removeEventListener('senvion_variant_change', cb)
}

export function useSenvionVariant() {
  // useSyncExternalStore React 18 ka fastest way hai external state read karne ka
  return useSyncExternalStore(subscribe, () => current, () => '2XM')
}