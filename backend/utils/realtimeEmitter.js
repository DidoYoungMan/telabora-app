/**
 * realtimeEmitter.js
 * Thin singleton that holds a reference to the Socket.IO server.
 * entityService calls emit() to broadcast changes to connected SSE / WS clients.
 */

let _io = null;

module.exports = {
  init(io) {
    _io = io;
  },

  /**
   * Emit a realtime event to the room `appId:entityName`.
   * @param {string} appId
   * @param {string} entityName
   * @param {'create'|'update'|'delete'} type
   * @param {object} data  - the base44-serialized record
   */
  emit(appId, entityName, type, data) {
    if (!_io) return;
    const room = `${appId}:${entityName}`;
    const event = {
      type,
      id: data.id,
      data,
      timestamp: new Date().toISOString(),
    };
    _io.to(room).emit('entity_change', event);
  },
};  