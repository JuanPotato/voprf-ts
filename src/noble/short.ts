// Copyright (c) 2021 Cloudflare, Inc. and contributors.
// Copyright (c) 2021 Cloudflare, Inc.
// Licensed under the BSD-3-Clause license found in the LICENSE file or
// at https://opensource.org/licenses/BSD-3-Clause

import { Field } from '@noble/curves/abstract/modular.js'
import type { ECDSA } from '@noble/curves/abstract/weierstrass.js'
import type { GroupParams, HashToPointFunc, PointConstructor } from './types.js'
import type { HashID } from '../cryptoTypes.js'
import type { CHash } from '@noble/hashes/utils.js'

export interface MakeShortParamsArgs {
    curve: ECDSA
    hashID: HashID
    elementHash: HashToPointFunc
    securityBits: number
    hash: CHash
}

export function shortCurve({
    hashID,
    curve,
    elementHash,
    securityBits,
    hash
}: MakeShortParamsArgs): GroupParams {
    const scalarField = Field(curve.Point.CURVE().n)
    const Point = curve.Point as PointConstructor
    const elementFieldSize = curve.Point.Fp.BYTES

    return {
        isEdwards: false,

        scalar: {
            field: scalarField,
            size: scalarField.BYTES,
            hash: {
                type: 'hash_to_field',
                params: { p: curve.Point.CURVE().n, k: securityBits, expand: 'xmd' }
            }
        },

        element: {
            Point,
            hash: elementHash,
            size: {
                compressed: elementFieldSize + 1,
                standard: elementFieldSize * 2 + 1
            }
        },

        hash: {
            id: hashID,
            fn: hash,
            size: hash.outputLen
        }
    }
}
