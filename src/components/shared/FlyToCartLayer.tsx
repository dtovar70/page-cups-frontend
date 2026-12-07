import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router'

import { cancelCartFlights, CART_STATUS_ID, FLY_LAYER_ID } from '@/utils/flyToCart'

export function FlyToCartLayer() {
    const { pathname } = useLocation()
    useEffect(() => cancelCartFlights, [pathname])

    return createPortal(
        <>
            <div
                id={FLY_LAYER_ID}
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-45 overflow-hidden"
            />
            <div id={CART_STATUS_ID} role="status" className="sr-only" />
        </>,
        document.body,
    )
}
