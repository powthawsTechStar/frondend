import React, { useState } from 'react';
import { Edit, Download, Check } from 'lucide-react';
import Button from '../common/Button';

interface LeaveLetterTemplateProps {
  letterContent: string;
  onEdit: (content: string) => void;
}

const LeaveLetterTemplate: React.FC<LeaveLetterTemplateProps> = ({
  letterContent,
  onEdit,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(letterContent);

  const handleEdit = () => {
    setEditedContent(letterContent);
    setIsEditing(true);
  };

  const handleSave = () => {
    onEdit(editedContent);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleDownload = () => {
    // Create a Blob from the text content
    const blob = new Blob([letterContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);

    // Create temporary link and trigger download
    const a = document.createElement('a');
    a.href = url;
    a.download = 'leave_application.txt';
    document.body.appendChild(a);
    a.click();

    // Clean up
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex justify-between mb-2">
        <h3 className="text-sm font-medium text-gray-700">
          Application Letter
        </h3>
        <div className="flex space-x-2">
          {!isEditing ? (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={handleEdit}
                icon={<Edit size={14} />}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleDownload}
                icon={<Download size={14} />}
              >
                Download
              </Button>
            </>
          ) : (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={handleCancel}
                className="mr-2"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                variant="success"
                onClick={handleSave}
                icon={<Check size={14} />}
              >
                Save
              </Button>
            </>
          )}
        </div>
      </div>

      {isEditing ? (
        <textarea
          value={editedContent}
          onChange={(e) => setEditedContent(e.target.value)}
          className="w-full h-64 p-4 border border-gray-300 rounded-md font-mono text-sm focus:ring-2 focus:ring-primary focus:border-primary"
        />
      ) : (
        <div className="border border-gray-200 rounded-md p-4 bg-white whitespace-pre-wrap font-mono text-sm">
          {letterContent || 'Complete the form to generate leave letter...'}
        </div>
      )}
    </div>
  );
};

export default LeaveLetterTemplate;