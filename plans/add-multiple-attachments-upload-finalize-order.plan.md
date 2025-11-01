# Add Multiple Attachments Upload to Finalize Order Endpoint

## What was implemented

- Added support for multiple file attachments in `/app/finalize-order` endpoint
- Files are saved in `attachments/[orderId]/` directory structure
- Relative paths stored in database as array: `["attachments/[orderId]/file1.png", ...]`
- Fixed `timeSpent` field conversion from string to float for Prisma compatibility

## Files created/modified

### Created
- `src/main/middlewares/attachments-upload-middleware.ts` - Multer middleware for handling multiple file uploads

### Modified
- `src/presentation/protocols/http.ts` - Added `files?: any[]` to HttpRequest interface
- `src/main/adapters/express/express-route-adapter.ts` - Added files mapping from Express request
- `src/main/middlewares/index.ts` - Exported new upload middleware
- `src/main/routes/app-routes.ts` - Updated finalize-order route to use multipart/form-data instead of JSON
- `src/presentation/controllers/order/finalize-order-controller.ts` - Added attachment processing and timeSpent string-to-float conversion
- `src/data/usecases/finalize-order/db-finalize-order.ts` - Removed debug logging (kept error logging)
- `src/infra/db/postgresql/order/order-postgresql-repository.ts` - Removed debug logging (kept error logging)
- `src/main/middlewares/attachments-upload-middleware.ts` - Removed debug logging (kept error logging)

## Implementation details

### File upload flow
1. Files initially uploaded to `attachments/.temp/` directory
2. After multer processes multipart form, `orderId` is extracted from body
3. Files are moved to final destination: `attachments/[orderId]/`
4. Relative paths stored in `req.body.attachmentPaths` for controller
5. Controller uses these paths to save in database

### Supported file types
- Images: jpeg, jpg, png, gif, webp
- Documents: pdf, doc, docx, xls, xlsx
- Text: plain text, csv

### File size limit
- 20 MB per file

### Error handling
- Validates orderId presence
- Sanitizes orderId to prevent path traversal
- Cleans up temporary files on error
- Error logging only (debug logs removed for cleaner production code)

### Type conversion fixes
- `timeSpent`: Converts string to float before sending to Prisma
- `closedAt`: Validates date conversion from string

