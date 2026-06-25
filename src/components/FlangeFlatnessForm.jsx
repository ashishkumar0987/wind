import { useState } from 'react'
import { useStore } from '../store/useStore'
import ImageUpload from './ImageUpload'

export default function FlangeFlatnessForm({ pid, si, accent }) {
  const sKey = `flat_${pid}_${si}`
  const [data, setData] = useStore(sKey, {})
  
  const [formData, setFormData] = useState({
    bottomFlange: {
      nominalDia: 3572,
      measurements: {
        '1-71': '', '4-74': '', '7-77': '', '10-80': '', '13-83': '', '16-86': '', '19-89': '', 
        '22-92': '', '25-95': '', '28-98': '', '31-101': '', '34-104': '', '560': '', 
        '40-110': '', '43-113': '', '46-116': '', '49-119': '', '52-122': '', '55-125': '', 
        '58-128': '', '61-131': '', '64-134': '', '70-140': ''
      },
      differenceMax: '0.06 mm',
      result: 'OK'
    },
    topFlange: {
      nominalDia: 3425,
      measurements: {
        '1-46': '', '4-49': '', '7-52': '', '10-55': '', '13-58': '', '16-61': '', '19-64': '', 
        '22-67': '', '25-70': '', '28-73': '', '31-76': '', '34-79': '', '37-82': '', 
        '40-85': '', '43-88': ''
      },
      differenceMax: '0.04 mm',
      result: 'OK'
    },
    measurementInstructions: [
      'Marking of the measurement shall be done on Flange ID as shown in Figure-1',
      'Each measurement shall be taken on each 12" in verticle axis by using laser equipment',
      'Distance Between two measurement shall be below 500mm',
      'Perform every single measurement at the vertical axis'
    ]
  })

  const handleMeasurementChange = (flange, location, value) => {
    setFormData(prev => ({
      ...prev,
      [flange]: {
        ...prev[flange],
        measurements: {
          ...prev[flange].measurements,
          [location]: value
        }
      }
    }))
  }

  const handleRemarksChange = (value) => {
    setFormData(prev => ({
      ...prev,
      remarks: value
    }))
  }

  return (
    <div className="bg-surface border border-line rounded-lg p-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-6 pb-4 border-b border-line">
        <div>
          <h2 className="text-xl font-bold mb-2">Flange Flatness Inspection</h2>
          <div className="flex items-center gap-4 text-sm text-muted">
            <span>Format No.: GWPL-SEN-F-14</span>
            <span>Date: 21.01.2025</span>
            <span>Sheet: 2 of 3</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm font-medium">Customer: SENVION WIND TECHNOLOGY PVT. LTD.</div>
          <div className="text-sm text-muted">Supplier: GLOBAL WIND POWER LTD.</div>
          <div className="text-sm">Drawing No.: 10000143252-A</div>
          <div className="text-sm">Section ID: GWPL-SEN-2.7MHH140-0PT-T00</div>
        </div>
      </div>

      {/* Measurement Instructions */}
      <div className="mb-6">
        <h3 className="font-bold text-lg mb-3">Flange Measurement Instructions:</h3>
        <div className="bg-base/20 p-4 rounded border border-line">
          <ol className="text-sm space-y-1">
            {formData.measurementInstructions.map((instruction, index) => (
              <li key={index} className="flex items-start">
                <span className="mr-2">•</span>
                <span>{instruction}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Flange Diagram */}
      <div className="mb-6">
        <div className="flex items-center gap-4">
          <div className="w-32 h-32 border border-line rounded flex items-center justify-center">
            <svg width="120" height="120" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" stroke="#253040" strokeWidth="2"/>
              <circle cx="60" cy="60" r="45" fill="none" stroke="#253040" strokeWidth="1" strokeDasharray="3 3"/>
              <circle cx="60" cy="60" r="5" fill="#111820"/>
              <circle cx="60" cy="60" r="2" fill="#e8a045"/>
              <text x="60" y="115" textAnchor="middle" fontSize="9" fill="#5f7085">MEASUREMENT AXIS</text>
            </svg>
          </div>
          <div className="flex-1">
            <div className="text-sm text-muted mb-2">Measurement points around the flange circumference</div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-xs">Measurement points</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Flange */}
      <div className="mb-6">
        <h3 className="font-bold text-lg mb-3">Bottom Flange</h3>
        <div className="overflow-x-auto">
          <table className="w-full border border-line">
            <thead>
              <tr className="bg-base/30">
                <th className="border border-line p-2 text-left">Location</th>
                <th className="border border-line p-2 text-left">Measured Value</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-line p-2 font-medium">Nominal dia</td>
                <td className="border border-line p-2 font-medium">3572</td>
              </tr>
              {Object.entries(formData.bottomFlange.measurements).map(([location, value]) => (
                <tr key={`bottom-${location}`}>
                  <td className="border border-line p-2">{location}</td>
                  <td className="border border-line p-2">
                    <input type="text" className="w-full inp px-2 py-1 text-sm" 
                      value={value} 
                      onChange={e => handleMeasurementChange('bottomFlange', location, e.target.value)} />
                  </td>
                </tr>
              ))}
              <tr>
                <td className="border border-line p-2 font-medium">Difference Max.</td>
                <td className="border border-line p-2 font-medium">0.06 mm</td>
              </tr>
              <tr>
                <td className="border border-line p-2 font-medium">Result</td>
                <td className="border border-line p-2 font-medium text-success">OK</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Flange */}
      <div className="mb-6">
        <h3 className="font-bold text-lg mb-3">Top Flange</h3>
        <div className="overflow-x-auto">
          <table className="w-full border border-line">
            <thead>
              <tr className="bg-base/30">
                <th className="border border-line p-2 text-left">Location</th>
                <th className="border border-line p-2 text-left">Measured Value</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-line p-2 font-medium">Nominal dia</td>
                <td className="border border-line p-2 font-medium">3425</td>
              </tr>
              {Object.entries(formData.topFlange.measurements).map(([location, value]) => (
                <tr key={`top-${location}`}>
                  <td className="border border-line p-2">{location}</td>
                  <td className="border border-line p-2">
                    <input type="text" className="w-full inp px-2 py-1 text-sm" 
                      value={value} 
                      onChange={e => handleMeasurementChange('topFlange', location, e.target.value)} />
                  </td>
                </tr>
              ))}
              <tr>
                <td className="border border-line p-2 font-medium">Difference Max.</td>
                <td className="border border-line p-2 font-medium">0.04 mm</td>
              </tr>
              <tr>
                <td className="border border-line p-2 font-medium">Result</td>
                <td className="border border-line p-2 font-medium text-success">OK</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Measurement Points Diagram */}
      <div className="mb-6">
        <h3 className="font-bold text-lg mb-3">Measurement Points Layout</h3>
        <div className="bg-base/20 p-4 rounded border border-line">
          <div className="w-64 h-64 mx-auto border border-line rounded flex items-center justify-center">
            <svg width="200" height="200" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="80" fill="none" stroke="#253040" strokeWidth="2"/>
              <circle cx="100" cy="100" r="75" fill="none" stroke="#253040" strokeWidth="1" strokeDasharray="3 3"/>
              
              {/* Measurement points around the circle */}
              {Array.from({ length: 20 }, (_, i) => {
                const angle = (i * 360 / 20) * Math.PI / 180
                const x = 100 + 70 * Math.cos(angle)
                const y = 100 + 70 * Math.sin(angle)
                return (
                  <circle key={i} cx={x} cy={y} r="3" fill="#e8a045"/>
                )
              })}
              
              <text x="100" y="190" textAnchor="middle" fontSize="10" fill="#5f7085">Measurement Points Distribution</text>
            </svg>
          </div>
        </div>
      </div>

      {/* Image Upload */}
      <ImageUpload pid={pid} si={si} topic="flat_img" label="Upload flange flatness measurement photos and inspection reports" />
    </div>
  )
}