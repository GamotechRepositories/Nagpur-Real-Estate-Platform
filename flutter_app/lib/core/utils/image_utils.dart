import 'package:flutter/material.dart';
import 'package:cached_network_image/cached_network_image.dart';
import '../constants/api_constants.dart';

/// Resolves relative `/uploads/...` media paths from Admin/Web against backend root.
String resolveMediaUrl(String? url, {String fallbackUrl = ''}) {
  if (url == null) return fallbackUrl;
  final trimmed = url.trim();
  if (trimmed.isEmpty) return fallbackUrl;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  final root = ApiConstants.baseUrl.replaceFirst(RegExp(r'/api/v1/?$'), '');
  final path = trimmed.startsWith('/') ? trimmed : '/$trimmed';
  return '$root$path';
}

/// Validates whether a given URL is a legitimate HTTP/HTTPS web image URL.
bool isValidImageUrl(String? url) {
  if (url == null) return false;
  final trimmed = url.trim();
  if (trimmed.isEmpty) return false;
  return trimmed.startsWith('http://') || trimmed.startsWith('https://');
}

/// Safely creates a [CachedNetworkImageProvider] only when the URL is non-empty
/// and valid. Returns `null` instead of throwing `ArgumentError: No host specified`.
ImageProvider? safeImageProvider(String? url, {String? fallbackUrl}) {
  final resolved = resolveMediaUrl(url);
  if (isValidImageUrl(resolved)) {
    return CachedNetworkImageProvider(resolved);
  }
  final resolvedFallback = resolveMediaUrl(fallbackUrl);
  if (isValidImageUrl(resolvedFallback)) {
    return CachedNetworkImageProvider(resolvedFallback);
  }
  return null;
}
