import { describe, it, afterEach } from "mocha";
import { strict as assert } from "node:assert";
import sinon from "sinon";

import User from "../../models/User.js";
import Intervention from "../../models/Intervention.js";

import { acceptIntervention } from "../../services/technician.service.js";
import { completeIntervention } from "../../services/intervention.service.js";

describe("GeoAssist - Technician Service", function () {
  afterEach(function () {
    sinon.restore();
  });

  describe("acceptIntervention", function () {
    it("should accept a valid intervention and update status, technician and history", async function () {
      const technicianId = "technician123";
      const interventionId = "intervention123";

      const technician = {
        _id: technicianId,
        location: {
          type: "Point",
          coordinates: [-9.5981, 30.4278],
        },
        availability: true,
        activeIntervention: null,
      };

      const candidate = {
        _id: interventionId,
        site: {
          _id: "site123",
          name: "Test Site",
        },
      };

      const acceptedIntervention = {
        _id: interventionId,
        technician: technicianId,
        status: "affectee",
      };

      sinon.stub(User, "findOne").returns({
        select: sinon.stub().resolves(technician),
      });

      sinon.stub(Intervention, "exists").resolves(null);

      sinon.stub(Intervention, "findOne").returns({
        populate: sinon.stub().resolves(candidate),
      });

      const technicianLockStub = sinon
        .stub(User, "findOneAndUpdate")
        .resolves(technician);

      // Update intervention
      const interventionPopulateStub = sinon
        .stub()
        .resolves(acceptedIntervention);

      const interventionUpdateStub = sinon.stub(
        Intervention,
        "findOneAndUpdate",
      );

      interventionUpdateStub.returns({
        populate: interventionPopulateStub,
      });

      const result = await acceptIntervention(technicianId, interventionId, 5);

      assert.equal(result.status, "affectee");
      assert.equal(result.technician, technicianId);

      assert.equal(technicianLockStub.calledOnce, true);

      // Verify intervention update
      assert.equal(interventionUpdateStub.calledOnce, true);

      const updateArguments = interventionUpdateStub.firstCall.args;
      const updateData = updateArguments[1];

      assert.equal(updateData.$set.status, "affectee");
      assert.equal(updateData.$set.technician, technicianId);

      assert.equal(updateData.$push.history.status, "affectee");
      assert.equal(updateData.$push.history.changedBy, technicianId);
      assert.ok(updateData.$push.history.changedAt instanceof Date);
    });
  });
  it("should reject an unavailable technician", async function () {
    const technicianId = "507f1f77bcf86cd799439011";

    const technician = {
      _id: technicianId,
      location: {
        type: "Point",
        coordinates: [-9.5981, 30.4278],
      },
      availability: false,
      activeIntervention: null,
    };

    sinon.stub(User, "findOne").returns({
      select: sinon.stub().resolves(technician),
    });

    await assert.rejects(
      acceptIntervention(technicianId, "507f1f77bcf86cd799439012", 5),
      (error) => error.statusCode === 403,
    );
  });
  it("should reject a technician who already has an active mission", async function () {
    const technicianId = "507f1f77bcf86cd799439011";
    const interventionId = "507f1f77bcf86cd799439012";
    const activeInterventionId = "507f1f77bcf86cd799439013";

    const technician = {
      _id: technicianId,
      location: {
        type: "Point",
        coordinates: [-9.5981, 30.4278],
      },
      availability: true,
      activeIntervention: activeInterventionId,
    };

    sinon.stub(User, "findOne").returns({
      select: sinon.stub().resolves(technician),
    });

    // Mock the database query
    sinon.stub(Intervention, "exists").resolves(null);

    await assert.rejects(
      acceptIntervention(technicianId, interventionId, 5),
      (error) => error.statusCode === 409,
    );
  });

  describe("completeIntervention", function () {
    it("should reject closing an intervention that has not started yet", async function () {
      const technicianId = "technician123";
      const interventionId = "intervention123";

      const interventionPopulateStub = sinon.stub().resolves(null);

      const interventionUpdateStub = sinon
        .stub(Intervention, "findOneAndUpdate")
        .returns({
          populate: interventionPopulateStub,
        });

      await assert.rejects(
        completeIntervention(technicianId, interventionId),
        (error) => error.statusCode === 409,
      );

      assert.equal(interventionUpdateStub.calledOnce, true);

      const filter = interventionUpdateStub.firstCall.args[0];

      assert.equal(filter.technician, technicianId);
      assert.equal(filter.status, "en_cours");
    });
  });
});
