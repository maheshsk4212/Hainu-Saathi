import 'fake-indexeddb/auto'
import '@testing-library/jest-dom/vitest'
import { useAppStore } from '../lib/store'

// Existing tests start past the first-run screen.
useAppStore.setState({ onboarded: true })
