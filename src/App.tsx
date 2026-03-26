import { useState, useEffect, useCallback, useMemo, createContext, useContext } from 'react'
import Header from './components/Header'
import KPICards from './components/KPICards'
import MapContainer from './components/MapContainer'
import FilterPanel from './components/FilterPanel'
import DataTable from './components/DataTable'
import Charts from './components/Charts'
import FeaturePopup from './components/FeaturePopup'
import { Feature, Statistics, Lookups, FilterState } from './types'

// Hyperscaler companies (excludes "Colo - All Other")
const HYPERSCALER_COMPANIES = [
  'Hyperscaler',
  'NovaTech Industries',
  'Apex Cloud Solutions',
  'Meridian Digital',
  'Titan Infrastructure',
  'Pinnacle Systems'
]

// Filter Context
interface FilterContextType {
  filters: FilterState
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>
  clearFilters: () => void
}

export const FilterContext = createContext<FilterContextType | null>(null)

export function useFilters() {
  const context = useContext(FilterContext)
  if (!context) throw new Error('useFilters must be used within FilterProvider')
  return context
}

// Initial filter state
const initialFilters: FilterState = {
  company: '',
  source: '',
  status: '',
  region: '',
  country: '',
  tier: '',
  minMw: 0,
  maxMw: 10000,
  essentialOnly: false,
  hyperscalersOnly: false,
  search: '',
  capacityType: 'full_capacity_mw',
}

// ============================================================================
// Static data loader — replaces all /api/* calls
// ============================================================================
async function loadStaticJSON<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(path)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json() as T
  } catch (err) {
    console.error(`Failed to load ${path}:`, err)
    return null
  }
}

function App() {
  // Raw (unfiltered) data loaded once from static files
  const [allFeatures, setAllFeatures] = useState<Feature[]>([])
  const [statistics, setStatistics] = useState<Statistics | null>(null)
  const [lookups, setLookups] = useState<Lookups | null>(null)
  const [filters, setFilters] = useState<FilterState>(initialFilters)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeView, setActiveView] = useState<'map' | 'table' | 'charts'>('map')
  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null)
  const [popupFeature, setPopupFeature] = useState<Feature | null>(null)
  const [layer, setLayer] = useState<'combined' | 'campuses' | 'buildings'>('combined')

  // Clear all filters
  const clearFilters = useCallback(() => {
    setFilters(initialFilters)
  }, [])

  // Check if any filters are active
  const isFiltered = useMemo(() => {
    return (
      filters.company !== '' ||
      filters.source !== '' ||
      filters.status !== '' ||
      filters.region !== '' ||
      filters.country !== '' ||
      filters.tier !== '' ||
      filters.minMw > 0 ||
      filters.maxMw < 10000 ||
      filters.essentialOnly ||
      filters.hyperscalersOnly ||
      filters.search !== ''
    )
  }, [filters])

  // ========== Load all static data on mount ==========
  useEffect(() => {
    async function loadAll() {
      setLoading(true)
      setError(null)
      try {
        const [lookupsData, statsData, combinedData, campusesData, buildingsData] = await Promise.all([
          loadStaticJSON<Lookups>('/data/lookups.json'),
          loadStaticJSON<Statistics>('/data/statistics.json'),
          loadStaticJSON<{ features: Feature[] }>('/data/combined.geojson'),
          loadStaticJSON<{ features: Feature[] }>('/data/campuses.geojson'),
          loadStaticJSON<{ features: Feature[] }>('/data/buildings.geojson'),
        ])

        if (lookupsData) setLookups(lookupsData)
        if (statsData) setStatistics(statsData)

        // Store all layer data in a map for quick switching
        layerCache.current = {
          combined: combinedData?.features || [],
          campuses: campusesData?.features || [],
          buildings: buildingsData?.features || [],
        }

        setAllFeatures(layerCache.current[layer])
      } catch (err) {
        console.error('Failed to load static data:', err)
        setError('Failed to load data files.')
      } finally {
        setLoading(false)
      }
    }
    loadAll()
  }, [])

  // Cache for all layers
  const layerCache = useCallback(() => {}, []) as any
  // Use a ref instead
  const layerCacheRef = useMemo(() => ({ current: {} as Record<string, Feature[]> }), [])
  // Reassign
  const layerCacheActual = layerCacheRef

  // Overwrite the above with a proper ref approach
  const layerCacheData = useMemo(() => ({ current: {} as Record<string, Feature[]> }), [])

  // Re-do the loading with a proper pattern:
  // We'll store everything in state instead.
  const [allLayers, setAllLayers] = useState<Record<string, Feature[]>>({})

  // Load all static data on mount (corrected)
  useEffect(() => {
    async function loadAll() {
      setLoading(true)
      setError(null)
      try {
        const [lookupsData, statsData, combinedData, campusesData, buildingsData] = await Promise.all([
          loadStaticJSON<Lookups>('/data/lookups.json'),
          loadStaticJSON<Statistics>('/data/statistics.json'),
          loadStaticJSON<{ features: Feature[] }>('/data/combined.geojson'),
          loadStaticJSON<{ features: Feature[] }>('/data/campuses.geojson'),
          loadStaticJSON<{ features: Feature[] }>('/data/buildings.geojson'),
        ])

        if (lookupsData) setLookups(lookupsData)
        if (statsData) setStatistics(statsData)

        const layers = {
          combined: combinedData?.features || [],
          campuses: campusesData?.features || [],
          buildings: buildingsData?.features || [],
        }
        setAllLayers(layers)
        setAllFeatures(layers[layer])
      } catch (err) {
        console.error('Failed to load static data:', err)
        setError('Failed to load data files.')
      } finally {
        setLoading(false)
      }
    }
    loadAll()
  }, [])

  // Switch layer source when layer changes
  useEffect(() => {
    if (allLayers[layer]) {
      setAllFeatures(allLayers[layer])
    }
  }, [layer, allLayers])

  // ========== Client-side filtering ==========
  const features = useMemo(() => {
    let filtered = allFeatures

    if (filters.company) {
      const companies = filters.company.split(',').map(c => c.trim())
      filtered = filtered.filter(f =>
        companies.includes(f.properties.company_clean_filter || '') ||
        companies.includes(f.properties.company_clean || '')
      )
    }

    if (filters.source) {
      const sources = filters.source.split(',').map(s => s.trim())
      filtered = filtered.filter(f => {
        const sourceValue = f.properties.source || ''
        return sources.some(s => sourceValue.includes(s))
      })
    }

    if (filters.status) {
      const statuses = filters.status.split(',').map(s => s.trim())
      filtered = filtered.filter(f => statuses.includes(f.properties.facility_status || ''))
    }

    if (filters.region) {
      const regions = filters.region.split(',').map(r => r.trim())
      filtered = filtered.filter(f => regions.includes(f.properties.region || ''))
    }

    if (filters.country) {
      const countries = filters.country.split(',').map(c => c.trim())
      filtered = filtered.filter(f => countries.includes(f.properties.country || ''))
    }

    if (filters.tier) {
      const tiers = filters.tier.split(',').map(t => t.trim())
      filtered = filtered.filter(f => tiers.includes(f.properties.tier || ''))
    }

    if (filters.minMw > 0) {
      filtered = filtered.filter(f => (f.properties.full_capacity_mw || 0) >= filters.minMw)
    }

    if (filters.maxMw < 10000) {
      filtered = filtered.filter(f => (f.properties.full_capacity_mw || 0) <= filters.maxMw)
    }

    if (filters.essentialOnly) {
      filtered = filtered.filter(f => f.properties.is_essential)
    }

    if (filters.hyperscalersOnly) {
      filtered = filtered.filter(f =>
        HYPERSCALER_COMPANIES.includes(f.properties.company_clean_filter || '')
      )
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(f => {
        const searchable = [
          f.properties.company_clean,
          f.properties.campus_name,
          f.properties.building_name,
          f.properties.city,
          f.properties.ucid,
          f.properties.unique_id,
        ].filter(Boolean).join(' ').toLowerCase()
        return searchable.includes(searchLower)
      })
    }

    return filtered
  }, [allFeatures, filters])

  // ========== Client-side export ==========
  const handleExportCSV = useCallback(() => {
    if (!features.length) return

    const allKeys = new Set<string>()
    features.forEach(f => Object.keys(f.properties).forEach(k => allKeys.add(k)))
    const headers = ['longitude', 'latitude', ...Array.from(allKeys).sort()]

    const rows = features.map(f => {
      const coords = f.geometry?.coordinates || [null, null]
      const row: Record<string, any> = { longitude: coords[0], latitude: coords[1], ...f.properties }
      return headers.map(h => JSON.stringify(row[h] ?? '')).join(',')
    })

    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `datacenter_${layer}_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }, [features, layer])

  const handleExportGeoJSON = useCallback(() => {
    if (!features.length) return

    const geojson = { type: 'FeatureCollection', features }
    const blob = new Blob([JSON.stringify(geojson, null, 2)], { type: 'application/geo+json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `datacenter_${layer}_${new Date().toISOString().slice(0, 10)}.geojson`
    a.click()
    URL.revokeObjectURL(url)
  }, [features, layer])

  return (
    <FilterContext.Provider value={{ filters, setFilters, clearFilters }}>
      <div className="min-h-screen relative">
        {/* Background Orbs */}
        <div className="bg-orbs">
          <div className="bg-orb bg-orb-1" />
          <div className="bg-orb bg-orb-2" />
          <div className="bg-orb bg-orb-3" />
        </div>

        {/* Main Content */}
        <div className="relative z-10">
          {/* Header */}
          <Header
            activeView={activeView}
            setActiveView={setActiveView}
            layer={layer}
            setLayer={setLayer}
            onExportCSV={handleExportCSV}
            onExportGeoJSON={handleExportGeoJSON}
          />

          {/* Main Layout */}
          <div className="flex">
            {/* Filter Sidebar */}
            <aside className="w-72 flex-shrink-0 p-4 h-[calc(100vh-64px)] overflow-y-auto">
              <FilterPanel lookups={lookups} />
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 p-4 h-[calc(100vh-64px)] overflow-y-auto">
              {/* KPI Cards */}
              <KPICards
                statistics={statistics}
                features={features}
                loading={loading}
                isFiltered={isFiltered}
              />

              {/* Error State */}
              {error && (
                <div className="glass-card p-6 mt-4 text-center">
                  <p className="text-red-400 mb-2">{error}</p>
                  <p className="text-sm text-gray-400">
                    Check that data files exist in <code className="bg-navy-700 px-2 py-1 rounded">public/data/</code>
                  </p>
                </div>
              )}

              {/* Content Views */}
              <div className="mt-4 relative min-h-[calc(100vh-280px)]">
                {/* Map View */}
                {activeView === 'map' && (
                  <div className="relative z-10">
                    <MapContainer
                      features={features}
                      loading={loading}
                      selectedFeature={selectedFeature}
                      filters={filters}
                      isBackground={false}
                      onFeatureClick={setPopupFeature}
                    />
                  </div>
                )}

                {/* Frosted Glass Overlay for Table View */}
                {activeView === 'table' && (
                  <div className="relative z-10 floating-sheet p-6 animate-fade-in">
                    <DataTable
                      features={features}
                      loading={loading}
                      selectedFeature={selectedFeature}
                      onSelectFeature={setSelectedFeature}
                      onRowClick={setPopupFeature}
                    />
                  </div>
                )}

                {/* Frosted Glass Overlay for Charts View */}
                {activeView === 'charts' && (
                  <div className="relative z-10 floating-sheet p-6 animate-fade-in">
                    <Charts
                      features={features}
                      statistics={statistics}
                      loading={loading}
                    />
                  </div>
                )}
              </div>
            </main>
          </div>
        </div>

        {/* Feature Popup - Full screen slide-in panel */}
        <FeaturePopup
          feature={popupFeature}
          onClose={() => setPopupFeature(null)}
        />
      </div>
    </FilterContext.Provider>
  )
}

export default App
