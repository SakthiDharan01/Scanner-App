import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { pickImage, uploadImageToSupabase, UploadResult } from '../services/imageUpload';

interface ImageUploaderProps {
  onUploadComplete?: (result: UploadResult) => void;
  userId?: string;
  bucketName?: string;
  showPreview?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onUploadComplete,
  userId,
  bucketName = 'scan-images',
  showPreview = true,
}) => {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);

  const handlePickImage = async () => {
    const image = await pickImage();
    if (image && image.uri) {
      setImageUri(image.uri);
      setUploadedUrl(null);
    }
  };

  const handleUpload = async () => {
    if (!imageUri) {
      Alert.alert('No Image', 'Please select an image first');
      return;
    }

    setUploading(true);
    try {
      const result = await uploadImageToSupabase(imageUri, bucketName, userId);
      
      if (result.success) {
        setUploadedUrl(result.url || null);
        Alert.alert('Success', 'Image uploaded successfully!');
        onUploadComplete?.(result);
      } else {
        Alert.alert('Upload Failed', result.error || 'Unknown error');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleReset = () => {
    setImageUri(null);
    setUploadedUrl(null);
  };

  return (
    <View style={styles.container}>
      {showPreview && imageUri && (
        <View style={styles.previewContainer}>
          <Image source={{ uri: imageUri }} style={styles.preview} />
        </View>
      )}

      {uploadedUrl && (
        <View style={styles.successContainer}>
          <Text style={styles.successText}>✅ Uploaded!</Text>
          <Text style={styles.urlText} numberOfLines={1}>
            {uploadedUrl}
          </Text>
        </View>
      )}

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.pickButton]}
          onPress={handlePickImage}
          disabled={uploading}
        >
          <Text style={styles.buttonText}>
            {imageUri ? '📷 Change Image' : '📷 Select Image'}
          </Text>
        </TouchableOpacity>

        {imageUri && !uploadedUrl && (
          <TouchableOpacity
            style={[styles.button, styles.uploadButton]}
            onPress={handleUpload}
            disabled={uploading}
          >
            {uploading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>⬆️ Upload</Text>
            )}
          </TouchableOpacity>
        )}

        {(imageUri || uploadedUrl) && (
          <TouchableOpacity
            style={[styles.button, styles.resetButton]}
            onPress={handleReset}
            disabled={uploading}
          >
            <Text style={styles.buttonText}>🔄 Reset</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  previewContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  preview: {
    width: 300,
    height: 300,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  successContainer: {
    backgroundColor: '#d4edda',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  successText: {
    color: '#155724',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  urlText: {
    color: '#155724',
    fontSize: 12,
  },
  buttonContainer: {
    gap: 12,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  pickButton: {
    backgroundColor: '#007AFF',
  },
  uploadButton: {
    backgroundColor: '#34C759',
  },
  resetButton: {
    backgroundColor: '#FF9500',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
