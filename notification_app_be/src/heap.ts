import { Notification, NotificationType, PriorityNotification } from './types';

const WEIGHTS: Record<NotificationType, number> = {
  Placement: 3,
  Result: 2,
  Event: 1
};

function calculatePriority(notification: Notification): number {
  const weight = WEIGHTS[notification.Type];
  const timestamp = new Date(notification.Timestamp).getTime();
  const now = Date.now();
  const recency = Math.floor((now - timestamp) / 1000);

  return weight * 100000 - recency;
}

class MaxHeap {
  private heap: PriorityNotification[] = [];

  insert(notification: Notification): void {
    const priorityNotif: PriorityNotification = {
      ...notification,
      priority: calculatePriority(notification)
    };

    this.heap.push(priorityNotif);
    this.bubbleUp(this.heap.length - 1);
  }

  private bubbleUp(index: number): void {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      if (this.heap[index].priority <= this.heap[parentIndex].priority) break;

      [this.heap[index], this.heap[parentIndex]] = [this.heap[parentIndex], this.heap[index]];
      index = parentIndex;
    }
  }

  extractMax(): PriorityNotification | null {
    if (this.heap.length === 0) return null;
    if (this.heap.length === 1) return this.heap.pop()!;

    const max = this.heap[0];
    this.heap[0] = this.heap.pop()!;
    this.bubbleDown(0);

    return max;
  }

  private bubbleDown(index: number): void {
    while (true) {
      const leftChild = 2 * index + 1;
      const rightChild = 2 * index + 2;
      let largest = index;

      if (leftChild < this.heap.length && this.heap[leftChild].priority > this.heap[largest].priority) {
        largest = leftChild;
      }

      if (rightChild < this.heap.length && this.heap[rightChild].priority > this.heap[largest].priority) {
        largest = rightChild;
      }

      if (largest === index) break;

      [this.heap[index], this.heap[largest]] = [this.heap[largest], this.heap[index]];
      index = largest;
    }
  }

  size(): number {
    return this.heap.length;
  }
}

export function getTopNPriorityNotifications(
  notifications: Notification[],
  n: number
): PriorityNotification[] {
  const heap = new MaxHeap();

  for (const notification of notifications) {
    heap.insert(notification);
  }

  const result: PriorityNotification[] = [];
  for (let i = 0; i < n && heap.size() > 0; i++) {
    const notif = heap.extractMax();
    if (notif) result.push(notif);
  }

  return result;
}
