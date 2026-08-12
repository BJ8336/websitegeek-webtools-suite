import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'
import {
  parseIPv4,
  calculateSubnet,
  ipv4ToBinary,
  binaryToIPv4,
  isValidIPv4,
  isValidIPv6,
  expandIPv6,
  compressIPv6,
} from '../../lib/ipTools'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('ip-address-tools')

const MODES = [
  { key: 'subnet', label: 'Subnet Calculator' },
  { key: 'binary', label: 'IPv4 ↔ Binary' },
  { key: 'validator', label: 'Validator' },
]

const SUBNET_ROWS = [
  ['network', 'Network address'],
  ['broadcast', 'Broadcast address'],
  ['subnetMask', 'Subnet mask'],
  ['wildcardMask', 'Wildcard mask'],
  ['firstHost', 'First usable host'],
  ['lastHost', 'Last usable host'],
  ['totalAddresses', 'Total addresses'],
  ['usableHosts', 'Usable hosts'],
]

function SubnetCalculator() {
  const [input, setInput] = useState('192.168.1.0/24')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const handleCalculate = () => {
    const [ip, prefixStr] = input.split('/')
    const prefix = Number(prefixStr)
    try {
      setResult(calculateSubnet(ip, prefix))
      setError('')
    } catch (err) {
      setResult(null)
      setError(err.message)
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="192.168.1.0/24"
          spellCheck={false}
          className="flex-1 rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleCalculate}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700"
        >
          Calculate
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {result && (
        <div className="mt-4 space-y-2">
          {SUBNET_ROWS.map(([key, label]) => (
            <div key={key} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
              <span className="w-44 shrink-0 text-sm font-semibold text-slate-700">{label}</span>
              <code className="font-mono text-sm text-slate-800">{result[key]}</code>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function BinaryConverter() {
  const [ipValue, setIpValue] = useState('')
  const [binaryValue, setBinaryValue] = useState('')
  const [error, setError] = useState('')

  const handleIpChange = (value) => {
    setIpValue(value)
    setError('')
    if (!value.trim()) {
      setBinaryValue('')
      return
    }
    try {
      setBinaryValue(ipv4ToBinary(parseIPv4(value)))
    } catch (err) {
      setError(err.message)
    }
  }

  const handleBinaryChange = (value) => {
    setBinaryValue(value)
    setError('')
    if (!value.trim()) {
      setIpValue('')
      return
    }
    try {
      setIpValue(binaryToIPv4(value))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="max-w-xl space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">IPv4 address</span>
        <input
          type="text"
          value={ipValue}
          onChange={(e) => handleIpChange(e.target.value)}
          placeholder="192.168.1.1"
          spellCheck={false}
          className="w-full rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">Binary (32-bit)</span>
        <input
          type="text"
          value={binaryValue}
          onChange={(e) => handleBinaryChange(e.target.value)}
          placeholder="11000000.10101000.00000001.00000001"
          spellCheck={false}
          className="w-full rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}

function Validator() {
  const [input, setInput] = useState('')
  const [copied, setCopied] = useState(false)

  const v4 = isValidIPv4(input.trim())
  const v6 = !v4 && isValidIPv6(input.trim())
  const checked = input.trim().length > 0

  let expanded = ''
  let compressed = ''
  if (v6) {
    try {
      expanded = expandIPv6(input.trim())
      compressed = compressIPv6(input.trim())
    } catch {
      // unreachable, v6 already confirmed valid
    }
  }

  return (
    <div className="max-w-xl">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">Address</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="192.168.1.1 or 2001:db8::1"
          spellCheck={false}
          className="w-full rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
      </label>

      {checked && (
        <div className="mt-4">
          {v4 && (
            <p className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm font-semibold text-green-800">
              ✓ Valid IPv4 address
            </p>
          )}
          {v6 && (
            <div className="space-y-2">
              <p className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm font-semibold text-green-800">
                ✓ Valid IPv6 address
              </p>
              <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                <span className="w-24 shrink-0 text-sm font-semibold text-slate-700">Expanded</span>
                <code className="flex-1 overflow-x-auto font-mono text-sm text-slate-800">{expanded}</code>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                <span className="w-24 shrink-0 text-sm font-semibold text-slate-700">Compressed</span>
                <code className="flex-1 overflow-x-auto font-mono text-sm text-slate-800">{compressed}</code>
                <button
                  type="button"
                  onClick={async () => setCopied(await copyToClipboard(compressed))}
                  className="shrink-0 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          )}
          {!v4 && !v6 && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
              ✗ Not a valid IPv4 or IPv6 address
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function IpAddressTools() {
  const [mode, setMode] = useState('subnet')

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-6 flex gap-2">
        {MODES.map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => setMode(option.key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              mode === option.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {mode === 'subnet' && <SubnetCalculator />}
      {mode === 'binary' && <BinaryConverter />}
      {mode === 'validator' && <Validator />}
    </div>
  )
}

export default IpAddressTools
