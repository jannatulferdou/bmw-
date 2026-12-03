import { useEffect } from 'react'
import { RoundedBox } from '@react-three/drei'

/** An original, lightweight cabin study, explicitly separate from the licensed exterior. */
export function InteriorModel({
  color,
  onReady,
}: {
  color: string
  onReady: (ready: boolean) => void
}) {
  useEffect(() => {
    onReady(true)
  }, [onReady])
  return (
    <group position={[0, -0.55, 0]}>
      <RoundedBox args={[2.6, 0.12, 3.1]} position={[0, 0, 0]} radius={0.08}>
        <meshStandardMaterial color="#151b23" roughness={0.85} />
      </RoundedBox>
      {[-0.67, 0.67].map((x) => (
        <group key={x} position={[x, 0, -0.48]}>
          <RoundedBox args={[0.82, 0.22, 0.95]} position={[0, 0.34, 0]} radius={0.1}>
            <meshStandardMaterial color={color} roughness={0.65} />
          </RoundedBox>
          <RoundedBox
            args={[0.77, 1.02, 0.22]}
            position={[0, 0.92, -0.4]}
            rotation={[-0.15, 0, 0]}
            radius={0.09}
          >
            <meshStandardMaterial color={color} roughness={0.65} />
          </RoundedBox>
          <RoundedBox args={[0.45, 0.32, 0.2]} position={[0, 1.57, -0.48]} radius={0.07}>
            <meshStandardMaterial color={color} roughness={0.65} />
          </RoundedBox>
          {[-0.32, 0.32].map((side) => (
            <RoundedBox
              key={side}
              args={[0.12, 0.82, 0.32]}
              position={[side, 0.86, -0.31]}
              radius={0.05}
            >
              <meshStandardMaterial color="#141b26" roughness={0.6} />
            </RoundedBox>
          ))}
          {[-0.18, 0, 0.18].map((seam) => (
            <mesh key={seam} position={[seam, 0.46, 0]}>
              <boxGeometry args={[0.008, 0.003, 0.68]} />
              <meshStandardMaterial color="#b4c8e0" />
            </mesh>
          ))}
        </group>
      ))}
      {[-1.24, 1.24].map((x) => (
        <group key={x} position={[x, 0.5, -0.05]}>
          <RoundedBox args={[0.13, 0.85, 2.55]} radius={0.05}>
            <meshStandardMaterial color="#1b2531" />
          </RoundedBox>
          <RoundedBox args={[0.16, 0.22, 1.8]} position={[0, 0.06, 0]} radius={0.04}>
            <meshStandardMaterial color={color} />
          </RoundedBox>
          <mesh position={[x > 0 ? -0.09 : 0.09, 0.3, 0]}>
            <boxGeometry args={[0.012, 0.015, 2.1]} />
            <meshStandardMaterial color="#63a5ff" emissive="#398cff" emissiveIntensity={2} />
          </mesh>
        </group>
      ))}
      <RoundedBox args={[2.42, 0.4, 0.52]} position={[0, 0.95, 1.15]} radius={0.08}>
        <meshStandardMaterial color="#1b2430" roughness={0.45} />
      </RoundedBox>
      <RoundedBox args={[0.37, 0.42, 1.75]} position={[0, 0.32, 0.12]} radius={0.06}>
        <meshStandardMaterial color="#202c3b" metalness={0.35} roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[0.13, 0.2, 0.16]} position={[0, 0.63, 0.45]} radius={0.03}>
        <meshStandardMaterial color="#8799ae" metalness={0.8} roughness={0.2} />
      </RoundedBox>
      {[
        { x: 0.63, width: 0.85 },
        { x: -0.2, width: 0.68 },
      ].map(({ x, width }) => (
        <group key={x} position={[x, 1.23, 0.83]}>
          <RoundedBox args={[width, 0.39, 0.045]} radius={0.025}>
            <meshStandardMaterial color="#050b15" roughness={0.25} />
          </RoundedBox>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[-width * 0.28 + i * width * 0.25, 0.03, -0.026]}>
              <boxGeometry args={[width * 0.15, 0.035 + i * 0.055, 0.005]} />
              <meshStandardMaterial color="#6ab4ff" emissive="#298cff" emissiveIntensity={1.4} />
            </mesh>
          ))}
          <mesh position={[0, -0.13, -0.026]}>
            <boxGeometry args={[width * 0.8, 0.012, 0.005]} />
            <meshStandardMaterial color="#6ab4ff" emissive="#298cff" />
          </mesh>
        </group>
      ))}
      <group position={[0.65, 0.99, 0.56]} rotation={[-0.22, 0, 0]}>
        <mesh>
          <torusGeometry args={[0.29, 0.035, 12, 40]} />
          <meshStandardMaterial color="#10151d" roughness={0.45} />
        </mesh>
        <RoundedBox args={[0.2, 0.15, 0.1]} radius={0.035}>
          <meshStandardMaterial color="#243144" metalness={0.4} />
        </RoundedBox>
        <mesh>
          <boxGeometry args={[0.52, 0.035, 0.04]} />
          <meshStandardMaterial color="#76879b" metalness={0.6} />
        </mesh>
        <mesh position={[0, -0.14, 0]}>
          <boxGeometry args={[0.04, 0.26, 0.04]} />
          <meshStandardMaterial color="#76879b" metalness={0.6} />
        </mesh>
      </group>
    </group>
  )
}
