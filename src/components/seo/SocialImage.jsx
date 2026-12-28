// src/components/seo/SocialImage.jsx
// The og:image / twitter:image tags of a public page. Goes next to the page's
// own <Helmet>; the page must be in ROUTES (scripts/prerender.js), which is
// what draws the image.

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ogImageUrl, OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT } from '../../utils/ogImage';

/**
 * @param {string} path   Page path ("/es/blog/…").
 * @param {string} title  Same title as the page, used as the image's alt text.
 * @param {string} [topic]      Blog topic key: picks the colour of the image.
 * @param {string} [topicLabel] Topic name printed on the image.
 */
const SocialImage = ({ path, title, topic, topicLabel }) => {
  const url = ogImageUrl(path);
  return (
    <Helmet>
      <meta property="og:site_name" content="Orary" />
      <meta property="og:image" content={url} />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content={String(OG_IMAGE_WIDTH)} />
      <meta property="og:image:height" content={String(OG_IMAGE_HEIGHT)} />
      <meta property="og:image:alt" content={title} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={url} />
      {topic && <meta name="orary:topic" content={topic} />}
      {topicLabel && <meta property="article:section" content={topicLabel} />}
    </Helmet>
  );
};

export default SocialImage;
