// Copyright (c) 2021 Cloudflare, Inc. and contributors.
// Copyright (c) 2021 Cloudflare, Inc.
// Licensed under the BSD-3-Clause license found in the LICENSE file or
// at https://opensource.org/licenses/BSD-3-Clause
import { p256, p256_hasher, p384, p384_hasher, p521, p521_hasher } from '@noble/curves/nist.js'
import { ed25519, ristretto255, ristretto255_hasher } from '@noble/curves/ed25519.js'
import { decaf448, decaf448_hasher, ed448 } from '@noble/curves/ed448.js'
import { sha256, sha384, sha512 } from '@noble/hashes/sha2.js'

import { errBadGroup, GROUP, type GroupID } from '../groupTypes.js'
import type { GroupParams } from './types.js'

import { shortCurve } from './short.js'
import { edwardsCurve } from './edwards.js'
import { shake256_512 } from './hashes.js'

const GROUPS: Record<GroupID, GroupParams> = {
    [GROUP.P256]: shortCurve({
        curve: p256,
        hashID: 'SHA-256',
        elementHash: p256_hasher,
        securityBits: 128,
        hash: sha256
    }),
    [GROUP.P384]: shortCurve({
        curve: p384,
        hashID: 'SHA-384',
        elementHash: p384_hasher,
        securityBits: 192,
        hash: sha384
    }),
    [GROUP.P521]: shortCurve({
        curve: p521,
        hashID: 'SHA-512',
        elementHash: p521_hasher,
        securityBits: 256,
        hash: sha512
    }),

    [GROUP.RISTRETTO255]: edwardsCurve({
        curve: ed25519,
        hashID: 'SHA-512',
        scalarHash: { type: 'xmd' },
        element: {
            hash: ristretto255_hasher,
            Point: ristretto255.Point
        },
        hash: sha512
    }),
    [GROUP.DECAF448]: edwardsCurve({
        curve: ed448,
        hashID: 'SHAKE256',
        scalarHash: { type: 'xof', k: 448 },
        element: {
            hash: decaf448_hasher,
            Point: decaf448.Point
        },
        hash: shake256_512
    })
}

export function getParams(gid: GroupID) {
    if (!Object.values(GROUP).includes(gid)) throw errBadGroup(gid)
    const { [gid]: params } = GROUPS
    return params
}
