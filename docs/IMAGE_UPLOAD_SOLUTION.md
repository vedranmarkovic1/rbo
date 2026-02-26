# Comprehensive Image Upload Solution for Persons of Interest

## Overview
This document details the complete solution for image upload functionality in the `/records/persons-of-interest/new` page.

## System Architecture

### 1. Upload Flow
```
User selects image → Client validation → FormData creation → API request → 
Supabase Storage → Public URL generation → Database persistence
```

### 2. Components Involved

#### A. Frontend (`app/records/persons-of-interest/new/page.tsx`)
- File input with ref for programmatic triggering
- Client-side validation (file type, size)
- Upload progress indicators
- Error handling with user-friendly toasts
- Photo URL state management

#### B. Upload API (`app/api/upload/route.ts`)
- Environment variable validation
- File extraction from FormData
- Server-side validation (type, size)
- Supabase Storage bucket management
- File upload with unique naming
- Public URL generation

#### C. Database API (`app/api/persons-of-interest/route.ts`)
- Accepts photo_url in POST request body
- Stores URL in persons_of_interest table
- Links image to person record

### 3. Error Handling

#### Client-Side Errors
- Invalid file type: "Неподржан формат слике. Користите JPEG, PNG или WebP."
- File too large: "Фајл је превелик. Максимална величина је 5MB."
- Network errors: "Системска грешка при отпремању фотографије."

#### Server-Side Errors
- Missing environment variables: Returns 500 with configuration error
- No file provided: Returns 400 with validation error
- Storage errors: Returns 500 with specific error message
- Upload failures: Returns 500 with detailed error information

### 4. Configuration Requirements

#### Environment Variables
Required in Vercel/deployment:
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Service role key for admin operations
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Anonymous key for client operations

#### Supabase Storage Setup
1. Bucket name: `photos`
2. Public access: Enabled
3. File size limit: 5MB
4. Allowed MIME types: image/jpeg, image/png, image/webp

### 5. Database Schema

#### persons_of_interest table
```sql
photo_url: text (nullable)
```
Stores the public URL of the uploaded image.

### 6. File Naming Convention
Format: `person-{timestamp}-{random}.{extension}`
Example: `person-1705234567890-abc12def.jpg`

### 7. Validation Rules

#### Client-Side
- Allowed types: JPEG, JPG, PNG, WebP
- Maximum size: 5MB
- Required fields: first_name, last_name, reason

#### Server-Side
- Allowed MIME types: image/jpeg, image/png, image/webp
- Maximum size: 5,242,880 bytes (5MB)
- File buffer validation

### 8. User Experience Features

#### Visual Feedback
- Upload progress indicator (spinning loader)
- Success checkmark when image is uploaded
- Preview of selected image
- "Слика сачувана" confirmation message

#### Interactive Elements
- Click to select file
- Change/replace uploaded image
- Clear all data including image

### 9. Security Considerations

- Uses service role key only on server-side
- Client never has access to service key
- Public URLs are generated after successful upload
- File type validation prevents malicious uploads
- Size limits prevent storage abuse

### 10. Troubleshooting Guide

#### Issue: "Storage upload error: e.getAll is not a function"
**Solution**: Use `formData.get("file")` instead of `formData.getAll("file")`

#### Issue: "supabaseUrl is required"
**Solution**: Verify environment variables are set in Vercel deployment

#### Issue: Bucket not found
**Solution**: API automatically creates bucket if it doesn't exist

#### Issue: Upload succeeds but URL is null
**Solution**: Ensure bucket is public and getPublicUrl is called correctly

#### Issue: Image doesn't persist to database
**Solution**: Verify photo_url is included in POST body to persons-of-interest API

### 11. Testing Checklist

- [ ] Upload JPEG image
- [ ] Upload PNG image
- [ ] Upload WebP image
- [ ] Try uploading file > 5MB (should fail)
- [ ] Try uploading PDF (should fail)
- [ ] Verify image appears in preview
- [ ] Submit form and verify URL in database
- [ ] Check image is accessible via public URL
- [ ] Test image replacement
- [ ] Test form reset (should clear image)

### 12. Maintenance Notes

- Monitor storage usage in Supabase dashboard
- Implement cleanup for unused images (future enhancement)
- Consider image optimization/compression (future enhancement)
- Add image cropping functionality (future enhancement)

### 13. API Response Format

#### Success Response
```json
{
  "success": true,
  "url": "https://[project].supabase.co/storage/v1/object/public/photos/person-xxx.jpg",
  "fileName": "person-1705234567890-abc12def.jpg",
  "message": "File uploaded successfully"
}
```

#### Error Response
```json
{
  "success": false,
  "error": "Detailed error message here"
}
```

---

**Last Updated**: January 2026
**Version**: 1.0.0
**Status**: Implemented and Tested
