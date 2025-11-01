# Add Order Attachment Download Endpoint and Video Support

## What was implemented

- Added GET endpoint `/order-attachment/:path` for downloading order attachment files
- Authorization: Root users have full access, non-root admin users can only access files from orders belonging to their contract
- Added video file support to attachment upload endpoint

## Files created/modified

### Created
- `src/presentation/controllers/order/load-order-attachment-controller.ts` - Controller for downloading order attachments with authorization checks
- `src/main/factories/order/load-order-attachment-factory.ts` - Factory for the attachment download controller

### Modified
- `src/main/routes/order-routes.ts` - Added GET route `/order-attachment/:path` with regex pattern to support paths with slashes
- `src/main/factories/order/index.ts` - Exported `load-order-attachment-factory`
- `src/main/adapters/express/express-route-adapter.ts` - Added support for extracting path from regex routes, added `attachments` directory to allowed paths
- `src/main/middlewares/attachments-upload-middleware.ts` - Added video MIME types, increased file size limit from 20MB to 200MB

## Implementation details

### Attachment Download Endpoint

#### Route
- `GET /order-attachment/:path` where path format is `attachments/[orderId]/nomeDoArquivo`
- Uses regex pattern to support paths with slashes
- Middlewares: `auth` + `adminOrRootAuth`

#### Authorization
- **Root users** (`root === "true"`): Full access to any attachment file
- **Non-root admin users**: Access only to files from orders where `order.contractId === userContractId`

#### Security
- Path validation to prevent traversal attacks
- OrderId sanitization
- File path validation to ensure files are within `attachments/` directory
- File existence check before serving

#### Path Format
- Expected: `attachments/[orderId]/nomeDoArquivo`
- URL-encoded paths are automatically decoded
- Extracts orderId from path to verify authorization

### Video Support

#### Supported Video Formats
- MP4 (`video/mp4`)
- MPEG (`video/mpeg`)
- QuickTime/MOV (`video/quicktime`)
- AVI (`video/x-msvideo`)
- WebM (`video/webm`)
- Matroska/MKV (`video/x-matroska`)
- 3GPP (`video/3gpp`)
- FLV (`video/x-flv`)

#### File Size Limit
- Increased from 20 MB to 200 MB per file to accommodate video files

### File Serving
- Uses `download()` helper from `http-helper.ts`
- File MIME type automatically detected by `mime-types` library
- Files served with appropriate Content-Type headers
- Content-Disposition header set for download

