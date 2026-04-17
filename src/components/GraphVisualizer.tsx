import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { SystemState } from '../types';
import { X } from 'lucide-react';

interface Node extends d3.SimulationNodeDatum {
  id: string;
  label: string;
  type: 'process' | 'resource';
}

interface Link extends d3.SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
  type: 'request' | 'allocation';
  instances: number;
}

export function GraphVisualizer({ state, deadlockedProcesses = [], deadlockedResources = [] }: { state: SystemState, deadlockedProcesses?: string[], deadlockedResources?: string[] }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  
  const simulationRef = useRef<d3.Simulation<Node, Link> | null>(null);
  const gRef = useRef<d3.Selection<SVGGElement, unknown, null, undefined> | null>(null);
  const nodesRef = useRef<Map<string, Node>>(new Map());

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    
    // Initialize SVG structure only once
    if (!gRef.current) {
      svg.selectAll('*').remove();
      
      svg.on('click', () => {
        setSelectedNodeId(null);
      });

      const defs = svg.append('defs');
      
      // Add glow filters
      const filter = defs.append('filter').attr('id', 'glow');
      filter.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur');
      const feMerge = filter.append('feMerge');
      feMerge.append('feMergeNode').attr('in', 'coloredBlur');
      feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

      const filterDeadlock = defs.append('filter').attr('id', 'glow-deadlock');
      filterDeadlock.append('feGaussianBlur').attr('stdDeviation', '6').attr('result', 'coloredBlur');
      const feMergeDeadlock = filterDeadlock.append('feMerge');
      feMergeDeadlock.append('feMergeNode').attr('in', 'coloredBlur');
      feMergeDeadlock.append('feMergeNode').attr('in', 'SourceGraphic');

      defs.selectAll('marker')
        .data(['request', 'allocation'])
        .enter().append('marker')
        .attr('id', d => `arrow-${d}`)
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 8)
        .attr('refY', 0)
        .attr('markerWidth', 7)
        .attr('markerHeight', 7)
        .attr('orient', 'auto')
        .append('path')
        .attr('fill', d => d === 'request' ? '#FF2D55' : '#00FF9D')
        .attr('d', 'M0,-5L10,0L0,5');

      // Add Legend
      const legend = svg.append('g').attr('transform', 'translate(20, 20)');
      legend.append('rect').attr('x', -10).attr('y', -10).attr('width', 130).attr('height', 110).attr('rx', 12).attr('fill', 'rgba(20, 30, 60, 0.5)').attr('stroke', 'rgba(255, 255, 255, 0.1)').style('backdrop-filter', 'blur(10px)');
      legend.append('circle').attr('cx', 10).attr('cy', 10).attr('r', 8).attr('fill', 'rgba(0, 212, 255, 0.2)').attr('stroke', '#00D4FF').attr('stroke-width', 2).attr('filter', 'url(#glow)');
      legend.append('text').attr('x', 25).attr('y', 14).text('Process').attr('fill', '#F8F9FF').attr('font-size', '12px').attr('font-family', 'Inter, sans-serif').attr('font-weight', '500');
      legend.append('rect').attr('x', 2).attr('y', 28).attr('width', 16).attr('height', 16).attr('rx', 4).attr('fill', 'rgba(255, 159, 64, 0.2)').attr('stroke', '#FF9F40').attr('stroke-width', 2).attr('filter', 'url(#glow)');
      legend.append('text').attr('x', 25).attr('y', 40).text('Resource').attr('fill', '#F8F9FF').attr('font-size', '12px').attr('font-family', 'Inter, sans-serif').attr('font-weight', '500');
      legend.append('line').attr('x1', 2).attr('y1', 56).attr('x2', 18).attr('y2', 56).attr('stroke', '#FF2D55').attr('stroke-width', 2).attr('marker-end', 'url(#arrow-request)');
      legend.append('text').attr('x', 25).attr('y', 60).text('Request').attr('fill', '#F8F9FF').attr('font-size', '12px').attr('font-family', 'Inter, sans-serif').attr('font-weight', '500');
      legend.append('line').attr('x1', 2).attr('y1', 76).attr('x2', 18).attr('y2', 76).attr('stroke', '#00FF9D').attr('stroke-width', 2).attr('marker-end', 'url(#arrow-allocation)');
      legend.append('text').attr('x', 25).attr('y', 80).text('Allocation').attr('fill', '#F8F9FF').attr('font-size', '12px').attr('font-family', 'Inter, sans-serif').attr('font-weight', '500');

      const g = svg.append('g');
      gRef.current = g;

      // Add groups for links and nodes to maintain z-index (links below nodes)
      g.append('g').attr('class', 'links');
      g.append('g').attr('class', 'link-labels');
      g.append('g').attr('class', 'nodes');

      const zoom = d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.2, 3])
        .on('zoom', (event) => {
          g.attr('transform', event.transform);
        });
      svg.call(zoom);

      const width = svgRef.current.clientWidth;
      const height = svgRef.current.clientHeight;

      simulationRef.current = d3.forceSimulation<Node>()
        .force('link', d3.forceLink<Node, Link>().id(d => d.id).distance(150))
        .force('charge', d3.forceManyBody().strength(-800))
        .force('center', d3.forceCenter(width / 2, height / 2))
        .force('collide', d3.forceCollide().radius(50));
    }

    const g = gRef.current;
    const simulation = simulationRef.current!;

    const newNodes: Node[] = [];
    const links: Link[] = [];

    // Add process nodes
    Object.values(state.processes).forEach(p => {
      const existing = nodesRef.current.get(p.id);
      newNodes.push(existing ? { ...existing, label: p.name } : { id: p.id, label: p.name, type: 'process' });
    });

    // Add resource nodes
    Object.values(state.resources).forEach(r => {
      const existing = nodesRef.current.get(r.id);
      newNodes.push(existing ? { ...existing, label: `${r.name} (${r.totalInstances})` } : { id: r.id, label: `${r.name} (${r.totalInstances})`, type: 'resource' });
    });

    // Update nodesRef
    nodesRef.current.clear();
    newNodes.forEach(n => nodesRef.current.set(n.id, n));

    // Add allocation links (resource -> process)
    Object.entries(state.allocations).forEach(([procId, resMap]) => {
      Object.entries(resMap).forEach(([resId, instances]) => {
        if (instances > 0) {
          links.push({ source: resId, target: procId, type: 'allocation', instances });
        }
      });
    });

    // Add request links (process -> resource)
    Object.entries(state.requests).forEach(([procId, resMap]) => {
      Object.entries(resMap).forEach(([resId, instances]) => {
        if (instances > 0) {
          links.push({ source: procId, target: resId, type: 'request', instances });
        }
      });
    });

    const deadlockedResourcesSet = new Set(deadlockedResources);

    // --- Update Links ---
    const linkPath = g.select('.links')
      .selectAll<SVGPathElement, Link>('path')
      .data(links, d => `${(d.source as any).id || d.source}-${(d.target as any).id || d.target}-${d.type}`);

    linkPath.exit()
      .transition().duration(300)
      .attr('opacity', 0)
      .remove();

    const linkPathEnter = linkPath.enter().append('path')
      .attr('fill', 'none')
      .attr('stroke', d => d.type === 'request' ? '#FF2D55' : '#00FF9D')
      .attr('stroke-width', 2.5)
      .attr('marker-end', d => `url(#arrow-${d.type})`)
      .attr('opacity', 0)
      .attr('filter', 'url(#glow)')
      .attr('stroke-dasharray', d => d.type === 'request' ? '5,5' : 'none')
      .attr('class', d => d.type === 'request' ? 'animate-flow' : '');

    linkPathEnter.transition().duration(500).attr('opacity', 0.8);

    const linkPathUpdate = linkPathEnter.merge(linkPath);

    // --- Update Link Labels ---
    const linkLabel = g.select('.link-labels')
      .selectAll<SVGTextElement, Link>('text')
      .data(links, d => `${(d.source as any).id || d.source}-${(d.target as any).id || d.target}-${d.type}`);

    linkLabel.exit()
      .transition().duration(300)
      .attr('opacity', 0)
      .remove();

    const linkLabelEnter = linkLabel.enter().append('text')
      .attr('fill', d => d.type === 'request' ? '#FF2D55' : '#00FF9D')
      .attr('font-size', '12px')
      .attr('font-weight', 'bold')
      .attr('text-anchor', 'middle')
      .style('text-shadow', '0px 1px 3px rgba(0,0,0,1)')
      .attr('opacity', 0)
      .text(d => `${d.instances}x`);

    linkLabelEnter.transition().duration(500).attr('opacity', 1);

    const linkLabelUpdate = linkLabelEnter.merge(linkLabel)
      .text(d => `${d.instances}x`);

    // --- Update Nodes ---
    const node = g.select('.nodes')
      .selectAll<SVGGElement, Node>('g.node')
      .data(newNodes, d => d.id);

    node.exit()
      .transition().duration(300)
      .attr('opacity', 0)
      .remove();

    const nodeEnter = node.enter().append('g')
      .attr('class', 'node')
      .style('cursor', 'pointer')
      .attr('opacity', 0)
      .on('click', (event, d) => {
        setSelectedNodeId(d.id);
        event.stopPropagation();
      })
      .call(d3.drag<any, any>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended));

    nodeEnter.transition().duration(500).attr('opacity', 1);

    // Append shapes to enter selection
    nodeEnter.filter(d => d.type === 'process')
      .append('circle')
      .attr('r', 24);

    nodeEnter.filter(d => d.type === 'resource')
      .append('rect')
      .attr('width', 48)
      .attr('height', 48)
      .attr('x', -24)
      .attr('y', -24)
      .attr('rx', 12);

    nodeEnter.append('text')
      .attr('dy', 42)
      .attr('text-anchor', 'middle')
      .attr('fill', '#F8F9FF')
      .attr('font-size', '13px')
      .attr('font-weight', '600')
      .attr('font-family', 'Inter, sans-serif')
      .style('text-shadow', '0px 2px 4px rgba(0,0,0,0.8)');

    const nodeUpdate = nodeEnter.merge(node);

    // Update classes and styles for all nodes (enter + update)
    nodeUpdate
      .attr('class', d => {
        let cls = 'node';
        if (d.type === 'process' && deadlockedProcesses.includes(d.id)) {
          cls += ' deadlock-node';
        }
        if (d.type === 'resource' && deadlockedResourcesSet.has(d.id)) {
          cls += ' deadlock-resource';
        }
        return cls;
      });

    nodeUpdate.select('circle')
      .attr('fill', (d: any) => deadlockedProcesses.includes(d.id) ? 'rgba(255, 45, 85, 0.2)' : 'rgba(0, 212, 255, 0.15)')
      .attr('stroke', (d: any) => {
        if (d.id === selectedNodeId) return '#ffffff';
        if (deadlockedProcesses.includes(d.id)) return '#FF2D55';
        return '#00D4FF';
      })
      .attr('stroke-width', (d: any) => d.id === selectedNodeId || deadlockedProcesses.includes(d.id) ? 4 : 2)
      .attr('filter', (d: any) => deadlockedProcesses.includes(d.id) ? 'url(#glow-deadlock)' : 'url(#glow)');

    nodeUpdate.select('rect')
      .attr('fill', (d: any) => deadlockedResourcesSet.has(d.id) ? 'rgba(255, 45, 85, 0.2)' : 'rgba(255, 159, 64, 0.15)')
      .attr('stroke', (d: any) => {
        if (d.id === selectedNodeId) return '#ffffff';
        if (deadlockedResourcesSet.has(d.id)) return '#FF2D55';
        return '#FF9F40';
      })
      .attr('stroke-width', (d: any) => d.id === selectedNodeId || deadlockedResourcesSet.has(d.id) ? 4 : 2)
      .attr('filter', (d: any) => deadlockedResourcesSet.has(d.id) ? 'url(#glow-deadlock)' : 'url(#glow)');

    nodeUpdate.select('text')
      .text((d: any) => d.label);

    // Hover effects
    nodeUpdate
      .on('mouseover', (event, d) => {
        nodeUpdate.style('opacity', 0.2);
        linkPathUpdate.style('opacity', 0.1);
        linkLabelUpdate.style('opacity', 0.1);
        
        const connectedIds = new Set([d.id]);
        linkPathUpdate.filter((l: any) => l.source.id === d.id || l.target.id === d.id)
          .style('opacity', 1)
          .each((l: any) => { connectedIds.add(l.source.id); connectedIds.add(l.target.id); });
          
        nodeUpdate.filter((n: any) => connectedIds.has(n.id)).style('opacity', 1);
        linkLabelUpdate.filter((l: any) => l.source.id === d.id || l.target.id === d.id).style('opacity', 1);
      })
      .on('mouseout', () => {
        nodeUpdate.style('opacity', 1);
        linkPathUpdate.style('opacity', 0.8);
        linkLabelUpdate.style('opacity', 1);
      });

    // Update simulation
    simulation.nodes(newNodes);
    const linkForce = simulation.force<d3.ForceLink<Node, Link>>('link');
    if (linkForce) {
      linkForce.links(links);
    }
    
    // Restart simulation with a small alpha to smoothly animate to new positions
    simulation.alpha(0.3).restart();

    simulation.on('tick', () => {
      linkPathUpdate.attr('d', (d: any) => {
        const dx = d.target.x - d.source.x;
        const dy = d.target.y - d.source.y;
        const dr = Math.sqrt(dx * dx + dy * dy);
        if (dr === 0) return `M${d.source.x},${d.source.y}L${d.target.x},${d.target.y}`;
        
        const offset = Math.min(28, dr / 2);
        const offsetX = (dx / dr) * offset;
        const offsetY = (dy / dr) * offset;
        
        const startX = d.source.x + offsetX;
        const startY = d.source.y + offsetY;
        const endX = d.target.x - offsetX;
        const endY = d.target.y - offsetY;

        const hasReverse = links.some(l => 
          (l.source as any).id === d.target.id && (l.target as any).id === d.source.id
        );

        if (hasReverse) {
          const sweep = d.source.id > d.target.id ? 1 : 0;
          return `M${startX},${startY}A${dr},${dr} 0 0,${sweep} ${endX},${endY}`;
        }
        
        return `M${startX},${startY}L${endX},${endY}`;
      });

      linkLabelUpdate
        .attr('x', (d: any) => {
          const hasReverse = links.some(l => (l.source as any).id === d.target.id && (l.target as any).id === d.source.id);
          const midX = (d.source.x + d.target.x) / 2;
          if (hasReverse) {
            const dx = d.target.x - d.source.x;
            const dy = d.target.y - d.source.y;
            const dr = Math.sqrt(dx * dx + dy * dy);
            const nx = -dy / dr;
            const sweep = d.source.id > d.target.id ? 1 : -1;
            return midX + nx * 15 * sweep;
          }
          return midX;
        })
        .attr('y', (d: any) => {
          const hasReverse = links.some(l => (l.source as any).id === d.target.id && (l.target as any).id === d.source.id);
          const midY = (d.source.y + d.target.y) / 2;
          if (hasReverse) {
            const dx = d.target.x - d.source.x;
            const dy = d.target.y - d.source.y;
            const dr = Math.sqrt(dx * dx + dy * dy);
            const ny = dx / dr;
            const sweep = d.source.id > d.target.id ? 1 : -1;
            return midY + ny * 15 * sweep;
          }
          return midY - 8;
        });

      nodeUpdate.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
      d3.select(this).style('cursor', 'grabbing');
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
      d3.select(this).style('cursor', 'pointer');
    }

  }, [state, deadlockedProcesses, deadlockedResources, selectedNodeId]);

  const renderDetailsPanel = () => {
    if (!selectedNodeId) return null;

    const process = state.processes[selectedNodeId];
    const resource = state.resources[selectedNodeId];

    if (process) {
      const held = state.allocations[process.id] || {};
      const requested = state.requests[process.id] || {};

      return (
        <div className="absolute top-4 right-4 w-72 bg-[rgba(20,30,60,0.8)] border border-white/10 backdrop-blur-xl rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.5)] p-5 text-sm z-10">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="font-bold text-[#00D4FF] text-base">{process.name}</h4>
              <span className="text-[#A0A8C0] text-xs font-mono">{process.id}</span>
            </div>
            <button onClick={() => setSelectedNodeId(null)} className="text-[#A0A8C0] hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <h5 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Held Resources</h5>
              {Object.keys(held).length === 0 ? (
                <div className="text-[#A0A8C0] italic text-xs">None</div>
              ) : (
                <ul className="space-y-1.5">
                  {Object.entries(held).map(([resId, count]) => count > 0 && (
                    <li key={resId} className="flex justify-between text-[#00FF9D] bg-[#00FF9D]/10 border border-[#00FF9D]/20 px-3 py-1.5 rounded-lg">
                      <span>{state.resources[resId]?.name || resId}</span>
                      <span className="font-mono font-bold">{count}x</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            
            <div>
              <h5 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Requested Resources</h5>
              {Object.keys(requested).length === 0 ? (
                <div className="text-[#A0A8C0] italic text-xs">None</div>
              ) : (
                <ul className="space-y-1.5">
                  {Object.entries(requested).map(([resId, count]) => count > 0 && (
                    <li key={resId} className="flex justify-between text-[#FF2D55] bg-[#FF2D55]/10 border border-[#FF2D55]/20 px-3 py-1.5 rounded-lg">
                      <span>{state.resources[resId]?.name || resId}</span>
                      <span className="font-mono font-bold">{count}x</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (resource) {
      // Calculate available instances
      let allocatedCount = 0;
      const allocatedTo: Record<string, number> = {};
      const requestedBy: Record<string, number> = {};

      Object.entries(state.allocations).forEach(([procId, resMap]) => {
        if (resMap[resource.id] > 0) {
          allocatedCount += resMap[resource.id];
          allocatedTo[procId] = resMap[resource.id];
        }
      });

      Object.entries(state.requests).forEach(([procId, resMap]) => {
        if (resMap[resource.id] > 0) {
          requestedBy[procId] = resMap[resource.id];
        }
      });

      const available = resource.totalInstances - allocatedCount;

      return (
        <div className="absolute top-4 right-4 w-72 bg-[rgba(20,30,60,0.8)] border border-white/10 backdrop-blur-xl rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.5)] p-5 text-sm z-10">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="font-bold text-[#FF9F40] text-base">{resource.name}</h4>
              <span className="text-[#A0A8C0] text-xs font-mono">{resource.id}</span>
            </div>
            <button onClick={() => setSelectedNodeId(null)} className="text-[#A0A8C0] hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex gap-4 mb-5 pb-4 border-b border-white/10">
            <div>
              <div className="text-xs text-white/50 uppercase tracking-wider">Total</div>
              <div className="font-mono font-bold text-white text-lg">{resource.totalInstances}</div>
            </div>
            <div>
              <div className="text-xs text-white/50 uppercase tracking-wider">Available</div>
              <div className={`font-mono font-bold text-lg ${available > 0 ? 'text-[#00FF9D]' : 'text-[#FF2D55]'}`}>{available}</div>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <h5 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Allocated To</h5>
              {Object.keys(allocatedTo).length === 0 ? (
                <div className="text-[#A0A8C0] italic text-xs">None</div>
              ) : (
                <ul className="space-y-1.5">
                  {Object.entries(allocatedTo).map(([procId, count]) => (
                    <li key={procId} className="flex justify-between text-[#00D4FF] bg-[#00D4FF]/10 border border-[#00D4FF]/20 px-3 py-1.5 rounded-lg">
                      <span>{state.processes[procId]?.name || procId}</span>
                      <span className="font-mono font-bold">{count}x</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            
            <div>
              <h5 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Requested By</h5>
              {Object.keys(requestedBy).length === 0 ? (
                <div className="text-[#A0A8C0] italic text-xs">None</div>
              ) : (
                <ul className="space-y-1.5">
                  {Object.entries(requestedBy).map(([procId, count]) => (
                    <li key={procId} className="flex justify-between text-[#FF2D55] bg-[#FF2D55]/10 border border-[#FF2D55]/20 px-3 py-1.5 rounded-lg">
                      <span>{state.processes[procId]?.name || procId}</span>
                      <span className="font-mono font-bold">{count}x</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <>
      <svg ref={svgRef} className="w-full h-full min-h-[400px] bg-transparent cursor-move" />
      {renderDetailsPanel()}
    </>
  );
}
