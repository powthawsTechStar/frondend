import React, { useState, useRef } from 'react';
import {
  X, Upload, Download, FileSpreadsheet,
  FileText, FileDown, Eye, Users
} from 'lucide-react';
import {
  exportTeachers,
  downloadTemplate,
  validateImport,
  importTeachers,
  exportAssignmentReport,
  validateFile,
  parseResults,
  type ExportOptions,
  type ImportOptions,
  type ValidationResult,
  type ImportResult
} from '../../services/excelTeacherApi';
import Button from '../common/Button';
import { LoadingSpinner } from '../common/LoadingStates';
import toast from 'react-hot-toast';

interface ExcelImportExportModalProps {
  onClose: () => void;
  onImportSuccess?: () => void;
}

type TabType = 'export' | 'import' | 'reports';

const ExcelImportExportModal: React.FC<ExcelImportExportModalProps> = ({
  onClose,
  onImportSuccess
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('export');
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationResults, setValidationResults] = useState<ValidationResult | null>(null);
  const [importResults, setImportResults] = useState<ImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Export options
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    includeInactive: false,
    teacherType: 'all',
    includeAssignments: true,
    includeWorkload: true,
    format: 'xlsx'
  });

  // Import options
  const [importOptions, setImportOptions] = useState<ImportOptions>({
    updateExisting: false,
    defaultPassword: 'Teacher123!',
    sheetName: '',
    skipValidation: false
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validation = validateFile(file);
    if (!validation.isValid) {
      toast.error(validation.error || 'Invalid file');
      return;
    }

    setSelectedFile(file);
    setValidationResults(null);
    setImportResults(null);
  };

  const handleExport = async () => {
    try {
      setLoading(true);
      await exportTeachers(exportOptions);
      toast.success('Teachers exported successfully');
    } catch (error: any) {
      console.error('Export error:', error);
      toast.error(error.message || 'Failed to export teachers');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      setLoading(true);
      await downloadTemplate();
      toast.success('Template downloaded successfully');
    } catch (error: any) {
      console.error('Template download error:', error);
      toast.error(error.message || 'Failed to download template');
    } finally {
      setLoading(false);
    }
  };

  const handleValidateFile = async () => {
    if (!selectedFile) {
      toast.error('Please select a file first');
      return;
    }

    try {
      setLoading(true);
      const response = await validateImport(selectedFile, importOptions);
      setValidationResults(response.data.validation);

      const parsed = parseResults(response.data.validation);
      if (parsed.hasErrors) {
        toast.error(`Validation failed: ${parsed.summary.errorRows} errors found`);
      } else {
        toast.success(`Validation passed: ${parsed.summary.validRows} valid rows`);
      }
    } catch (error: any) {
      console.error('Validation error:', error);
      toast.error(error.message || 'Failed to validate file');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) {
      toast.error('Please select a file first');
      return;
    }

    try {
      setLoading(true);
      const response = await importTeachers(selectedFile, importOptions);
      setImportResults(response.data.import);

      const parsed = parseResults(response.data.import);
      if (parsed.summary.successfulRows && parsed.summary.successfulRows > 0) {
        toast.success(`Import completed: ${parsed.summary.successfulRows} teachers processed`);
        onImportSuccess?.();
      }

      if (parsed.hasErrors) {
        toast.error(`${parsed.summary.errorRows} rows had errors`);
      }
    } catch (error: any) {
      console.error('Import error:', error);
      toast.error(error.message || 'Failed to import teachers');
    } finally {
      setLoading(false);
    }
  };

  const handleExportAssignmentReport = async () => {
    try {
      setLoading(true);
      await exportAssignmentReport({
        teacherType: exportOptions.teacherType,
        includeStudentCounts: true,
        format: exportOptions.format
      });
      toast.success('Assignment report exported successfully');
    } catch (error: any) {
      console.error('Assignment report export error:', error);
      toast.error(error.message || 'Failed to export assignment report');
    } finally {
      setLoading(false);
    }
  };

  const resetFileSelection = () => {
    setSelectedFile(null);
    setValidationResults(null);
    setImportResults(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const renderValidationResults = (results: ValidationResult) => {
    const parsed = parseResults(results);

    return (
      <div className="mt-4 space-y-4">
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-3">Validation Summary</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Total Rows:</span>
              <span className="ml-2 font-medium">{parsed.summary.totalRows}</span>
            </div>
            <div>
              <span className="text-gray-500">Valid Rows:</span>
              <span className="ml-2 font-medium text-green-600">{parsed.summary.validRows}</span>
            </div>
            <div>
              <span className="text-gray-500">Error Rows:</span>
              <span className="ml-2 font-medium text-red-600">{parsed.summary.errorRows}</span>
            </div>
            <div>
              <span className="text-gray-500">Duplicate Rows:</span>
              <span className="ml-2 font-medium text-yellow-600">{parsed.summary.duplicateRows}</span>
            </div>
          </div>
        </div>

        {parsed.hasErrors && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h5 className="font-medium text-red-800 mb-2">Errors Found</h5>
            <div className="max-h-32 overflow-y-auto space-y-2">
              {results.errors.slice(0, 5).map((error, index) => (
                <div key={index} className="text-sm text-red-700">
                  <span className="font-medium">Row {error.row}:</span> {error.errors.join(', ')}
                </div>
              ))}
              {results.errors.length > 5 && (
                <div className="text-sm text-red-600">
                  ... and {results.errors.length - 5} more errors
                </div>
              )}
            </div>
          </div>
        )}

        {parsed.hasDuplicates && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h5 className="font-medium text-yellow-800 mb-2">Duplicate Emails Found</h5>
            <div className="max-h-32 overflow-y-auto space-y-2">
              {results.duplicates.slice(0, 3).map((duplicate, index) => (
                <div key={index} className="text-sm text-yellow-700">
                  <span className="font-medium">Row {duplicate.row}:</span> {duplicate.data.Email}
                  (exists as {duplicate.existingTeacher.name})
                </div>
              ))}
              {results.duplicates.length > 3 && (
                <div className="text-sm text-yellow-600">
                  ... and {results.duplicates.length - 3} more duplicates
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <FileSpreadsheet className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Excel Import/Export</h2>
              <p className="text-gray-600">Manage teacher data with Excel files</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'export', label: 'Export', icon: Download },
              { id: 'import', label: 'Import', icon: Upload },
              { id: 'reports', label: 'Reports', icon: FileText }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {activeTab === 'export' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Export Teachers</h3>
                <p className="text-gray-600 mb-6">
                  Export teacher data to Excel or CSV format with customizable options.
                </p>
              </div>

              {/* Export Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-700">Export Options</h4>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Teacher Type
                    </label>
                    <select
                      value={exportOptions.teacherType}
                      onChange={(e) => setExportOptions({ ...exportOptions, teacherType: e.target.value as any })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="all">All Teachers</option>
                      <option value="school">School Teachers</option>
                      <option value="college">College Teachers</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Format
                    </label>
                    <select
                      value={exportOptions.format}
                      onChange={(e) => setExportOptions({ ...exportOptions, format: e.target.value as any })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="xlsx">Excel (.xlsx)</option>
                      <option value="csv">CSV (.csv)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-gray-700">Include Data</h4>

                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={exportOptions.includeInactive}
                        onChange={(e) => setExportOptions({ ...exportOptions, includeInactive: e.target.checked })}
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Include inactive teachers</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={exportOptions.includeAssignments}
                        onChange={(e) => setExportOptions({ ...exportOptions, includeAssignments: e.target.checked })}
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Include class assignments</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={exportOptions.includeWorkload}
                        onChange={(e) => setExportOptions({ ...exportOptions, includeWorkload: e.target.checked })}
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Include workload data</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Export Actions */}
              <div className="flex items-center space-x-4 pt-4 border-t border-gray-200">
                <Button
                  onClick={handleExport}
                  disabled={loading}
                  icon={loading ? <LoadingSpinner size={16} /> : <Download size={16} />}
                >
                  {loading ? 'Exporting...' : 'Export Teachers'}
                </Button>

                <Button
                  onClick={handleDownloadTemplate}
                  variant="outline"
                  icon={<FileDown size={16} />}
                >
                  Download Template
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'import' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Import Teachers</h3>
                <p className="text-gray-600 mb-6">
                  Import teacher data from Excel or CSV files. Download the template for the correct format.
                </p>
              </div>

              {/* File Upload */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                <div className="text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-4">
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <span className="mt-2 block text-sm font-medium text-gray-900">
                        {selectedFile ? selectedFile.name : 'Choose Excel or CSV file'}
                      </span>
                      <span className="mt-1 block text-xs text-gray-500">
                        Maximum file size: 10MB
                      </span>
                    </label>
                    <input
                      ref={fileInputRef}
                      id="file-upload"
                      name="file-upload"
                      type="file"
                      className="sr-only"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileSelect}
                    />
                  </div>
                  {selectedFile && (
                    <div className="mt-4 flex items-center justify-center space-x-2">
                      <Button
                        onClick={resetFileSelection}
                        variant="outline"
                        size="sm"
                      >
                        Remove File
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Import Options */}
              {selectedFile && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-700">Import Settings</h4>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Default Password
                      </label>
                      <input
                        type="text"
                        value={importOptions.defaultPassword}
                        onChange={(e) => setImportOptions({ ...importOptions, defaultPassword: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder="Teacher123!"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Sheet Name (optional)
                      </label>
                      <input
                        type="text"
                        value={importOptions.sheetName}
                        onChange={(e) => setImportOptions({ ...importOptions, sheetName: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder="Leave empty for first sheet"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-700">Options</h4>

                    <div className="space-y-3">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={importOptions.updateExisting}
                          onChange={(e) => setImportOptions({ ...importOptions, updateExisting: e.target.checked })}
                          className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Update existing teachers</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={importOptions.skipValidation}
                          onChange={(e) => setImportOptions({ ...importOptions, skipValidation: e.target.checked })}
                          className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Skip validation (not recommended)</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Import Actions */}
              {selectedFile && (
                <div className="flex items-center space-x-4 pt-4 border-t border-gray-200">
                  <Button
                    onClick={handleValidateFile}
                    disabled={loading}
                    variant="outline"
                    icon={loading ? <LoadingSpinner size={16} /> : <Eye size={16} />}
                  >
                    {loading ? 'Validating...' : 'Validate File'}
                  </Button>

                  <Button
                    onClick={handleImport}
                    disabled={loading || !!(validationResults && parseResults(validationResults).hasErrors)}
                    icon={loading ? <LoadingSpinner size={16} /> : <Upload size={16} />}
                  >
                    {loading ? 'Importing...' : 'Import Teachers'}
                  </Button>
                </div>
              )}

              {/* Validation Results */}
              {validationResults && renderValidationResults(validationResults)}

              {/* Import Results */}
              {importResults && (
                <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
                  <h4 className="font-medium text-green-800 mb-2">Import Completed</h4>
                  <div className="text-sm text-green-700">
                    Successfully processed {parseResults(importResults).summary.successfulRows} teachers
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Export Reports</h3>
                <p className="text-gray-600 mb-6">
                  Generate specialized reports for teacher assignments and analytics.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-3">
                    <Users className="h-6 w-6 text-blue-600" />
                    <h4 className="font-medium text-gray-900">Teacher Assignment Report</h4>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Detailed report of all teacher-class assignments with student counts.
                  </p>
                  <Button
                    onClick={handleExportAssignmentReport}
                    disabled={loading}
                    size="sm"
                    icon={<Download size={14} />}
                  >
                    Export Report
                  </Button>
                </div>

                <div className="border border-gray-200 rounded-lg p-4 opacity-50">
                  <div className="flex items-center space-x-3 mb-3">
                    <FileText className="h-6 w-6 text-gray-400" />
                    <h4 className="font-medium text-gray-500">Workload Analysis Report</h4>
                  </div>
                  <p className="text-sm text-gray-500 mb-4">
                    Comprehensive workload analysis and recommendations.
                  </p>
                  <Button
                    disabled
                    size="sm"
                    variant="outline"
                  >
                    Coming Soon
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200">
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ExcelImportExportModal;
