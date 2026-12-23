// https://developers.cloudflare.com/r2/examples/aws/aws-sdk-js-v3/
// https://developers.cloudflare.com/r2/api/s3/presigned-urls/
// https://developers.cloudflare.com/r2/api/s3/api/
// https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/Package/-aws-sdk-client-s3/Class/S3Client/

/**
plik z dokumentacji linki wyrzej
zadania: konfiguracja klienta s3 pod endpoint r2 bez trzymania sekretow w kodzie, izolacja plikow po prefiksach, losowa nazwa pliku zeby nie nadpisywały się one, podpisane url zeby klient wrzucał pliki bezsporednio do r2, usuwanie folderu z r2 zeby nie smiecic cloudflare, sprawdzanie czy typ pliku jest dozwolony
 */

// uzycie:
// routes/uploads.js uzywa - ALLOWED_TYPES, pagePrefix, createUploadUrl
// routes/pages.js uzywa - removePrefix, pagePrefix
// routes/account.js uzywa - removePrefix, userPrefix
// jobs.js uzywa - removePrefix, pagePrefix
const crypto = require('crypto');
const {
    S3Client,
    PutObjectCommand,
    ListObjectsV2Command,
    DeleteObjectCommand
} = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const s3Client = new S3Client({
    region: 'auto',
    endpoint: process.env.R2_ENDPOINT,
    forcePathStyle: true,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY
    }, requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED'
});
const BUCKET_NAME = process.env.R2_BUCKET;

const UPLOAD_URL_EXPIRES_IN_SECONDS = 5 * 60;
const FILE_EXTENSIONS = {
    'image/webp': 'webp',
    'image/jpeg': 'jpg',
    'image/png': 'png'
};
const ALLOWED_CONTENT_TYPES = Object.keys(FILE_EXTENSIONS);
function getUserFolder(userId) {
    return `users/${userId}/`;
}
function getPageFolder(userId, pageId) {
    return `${getUserFolder(userId)}pages/${pageId}/`;
}
async function createUploadUrl(folder, contentType) {
    const randomFileName = crypto.randomBytes(12).toString('hex');
    const fileKey = `${folder}${randomFileName}.${FILE_EXTENSIONS[contentType]}`;
    const command = new PutObjectCommand({ Bucket: BUCKET_NAME, Key: fileKey, ContentType: contentType });
    const uploadUrl = await getSignedUrl(s3Client, command, {
        expiresIn: UPLOAD_URL_EXPIRES_IN_SECONDS,
        signableHeaders: new Set(['content-type'])
    });
    return { uploadUrl, publicUrl: `${process.env.R2_PUBLIC_URL}/${fileKey}` };
}
async function deleteFolder(folder) {
    let continuationToken;
    do {
        const fileList = await s3Client.send(new ListObjectsV2Command({
            Bucket: BUCKET_NAME,
            Prefix: folder,
            ContinuationToken: continuationToken
        }));
        for (const file of fileList.Contents ?? []) {
            await s3Client.send(new DeleteObjectCommand({ Bucket: BUCKET_NAME, Key: file.Key }));
        }
        continuationToken = fileList.NextContinuationToken;
    } while (continuationToken);
}
module.exports = { 
    ALLOWED_CONTENT_TYPES, 
    getUserFolder, 
    getPageFolder, 
    createUploadUrl, 
    deleteFolder };
