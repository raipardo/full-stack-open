import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'

// every test starts with an empty page
afterEach(() => {
  cleanup()
})
