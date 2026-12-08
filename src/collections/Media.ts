import type { CollectionConfig } from 'payload'

import { createFolderField, createTagField } from 'payload'
import { invalidateCatalog } from './InmoCore'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    createFolderField({ relationTo: 'folders' }),
    createTagField({ relationTo: 'tags' }),
  ],
  upload: {
    modifyResponseHeaders: ({ headers }) => { headers.set('Cache-Control', 'public, max-age=300, s-maxage=300') },
  },
  hooks: { afterChange: [invalidateCatalog], afterDelete: [invalidateCatalog] },
}
