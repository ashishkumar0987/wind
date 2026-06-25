import { useStore } from '../store/useStore'

export default function SectionStatus({ pid, si, sec, accent }) {
  const flatData = useStore(`flat_${pid}_${si}`, {})[0]
  const dimData = useStore(`dim_${pid}_${si}`, {})[0]
  const drawingFiles = useStore(`files_${pid}_${si}_drawing`, [])[0]
  const weldableFiles = useStore(`files_${pid}_${si}_weldable`, [])[0]
  const dimImages = useStore(`files_${pid}_${si}_dim_img`, [])[0]

  const fields = sec.num <= 5 ? require('../data/towerConfig').DIM_FIELDS[sec.num] : require('../data/towerConfig').DIM_FIELDS[5]
  const dimFilled = Object.values(dimData).filter(v => v != null && !isNaN(v)).length

  return (
    <div className="bg-surface border border-line rounded-lg p-4">
      <h2 className="font-bold text-lg mb-4">Section Status Overview</h2>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between p-3 bg-base/30 rounded">
          <div>
            <h3 className="font-medium">Flange Flatness</h3>
            <p className="text-sm text-muted">
              {Object.keys(flatData?.bottom || {}).length > 0 ? 
                `${Object.keys(flatData.bottom).length} points measured` : 
                'Not measured'}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-muted">Status:</span>
            <span className="ml-2 text-sm font-bold text-muted">Pending</span>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 bg-base/30 rounded">
          <div>
            <h3 className="font-medium">Final Dimensional</h3>
            <p className="text-sm text-muted">
              {dimFilled > 0 ? `${dimFilled}/${fields.length} measured | ${dimImages.length} image(s)` : 'Not measured'}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-muted">Status:</span>
            <span className="ml-2 text-sm font-bold text-muted">Pending</span>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 bg-base/30 rounded">
          <div>
            <h3 className="font-medium">Section Drawing</h3>
            <p className="text-sm text-muted">
              {drawingFiles.length > 0 ? `${drawingFiles.length} PDF(s) uploaded` : 'No PDFs uploaded'}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-muted">Status:</span>
            <span className="ml-2 text-sm font-bold text-muted">Pending</span>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 bg-base/30 rounded">
          <div>
            <h3 className="font-medium">Weldable Check List</h3>
            <p className="text-sm text-muted">
              {weldableFiles.length > 0 ? `${weldableFiles.length} PDF(s) uploaded` : 'No PDFs uploaded'}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-muted">Status:</span>
            <span className="ml-2 text-sm font-bold text-muted">Pending</span>
          </div>
        </div>
      </div>

      <div className="mt-4 p-3 bg-base/50 rounded border border-line">
        <h3 className="font-medium mb-2">Overall Status</h3>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Completed:</span>
            <span className="font-mono">0/4</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Pending:</span>
            <span className="font-mono">4/4</span>
          </div>
        </div>
      </div>
    </div>
  )
}